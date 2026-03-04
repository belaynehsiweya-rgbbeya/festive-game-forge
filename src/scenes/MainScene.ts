import Phaser from 'phaser';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private opponent!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private ball!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private score = { player: 0, ai: 0 };
  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private timeLeft = 60;
  private timerEvent!: Phaser.Time.TimerEvent;
  private isMuted = false;
  private targetPointer: { x: number; y: number } | null = null;

  constructor() {
    super('MainScene');
  }

  preload() {
    const graphics = this.add.graphics();

    // Player Stick (Traditional curve)
    graphics.fillStyle(0x008800);
    graphics.fillRect(0, 0, 32, 32);
    graphics.generateTexture('player', 32, 32);
    graphics.clear();

    // Opponent Stick
    graphics.fillStyle(0xaa0000);
    graphics.fillRect(0, 0, 32, 32);
    graphics.generateTexture('opponent', 32, 32);
    graphics.clear();

    // Ball (Wooden Enkur)
    graphics.fillStyle(0xd2b48c); // BurlyWood color for wood
    graphics.fillCircle(10, 10, 10);
    graphics.generateTexture('ball', 20, 20);
    graphics.clear();

    // Goal Post
    graphics.lineStyle(6, 0xffffff, 0.5);
    graphics.strokeRect(0, 0, 12, 120);
    graphics.generateTexture('goal', 12, 120);
  }

  create() {
    this.score = { player: 0, ai: 0 };
    this.timeLeft = 60;

    // Grass Field Texture
    const grass = this.add.grid(400, 300, 800, 600, 40, 40, 0x2d5a27, 1, 0x24481f, 1);
    
    // Pitch Markings
    this.add.rectangle(400, 300, 2, 600, 0xffffff, 0.2);
    this.add.circle(400, 300, 80).setStrokeStyle(2, 0xffffff, 0.2);

    // Goals
    const leftGoal = this.physics.add.staticImage(15, 300, 'goal');
    const rightGoal = this.physics.add.staticImage(785, 300, 'goal');

    // Player
    this.player = this.physics.add.sprite(200, 300, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.setDrag(1200);
    this.player.setCircle(16);

    // Opponent AI
    this.opponent = this.physics.add.sprite(600, 300, 'opponent');
    this.opponent.setCollideWorldBounds(true);
    this.opponent.setDrag(1200);
    this.opponent.setCircle(16);

    // Ball
    this.ball = this.physics.add.sprite(400, 300, 'ball');
    this.ball.setCollideWorldBounds(true);
    this.ball.setBounce(0.85);
    this.ball.setDrag(0.985);
    this.ball.setDamping(true);
    this.ball.setCircle(10);

    // Collisions
    this.physics.add.collider(this.player, this.ball, this.handleHit, undefined, this);
    this.physics.add.collider(this.opponent, this.ball, this.handleHit, undefined, this);
    this.physics.add.collider(this.player, this.opponent);

    // Goal detection
    this.physics.add.overlap(this.ball, leftGoal, () => this.scoreGoal('ai'), undefined, this);
    this.physics.add.overlap(this.ball, rightGoal, () => this.scoreGoal('player'), undefined, this);

    // Keyboard Inputs
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,A,S,D') as any;

    // Touch/Mouse Input
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.targetPointer = { x: pointer.x, y: pointer.y };
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown) {
        this.targetPointer = { x: pointer.x, y: pointer.y };
      }
    });
    this.input.on('pointerup', () => {
      this.targetPointer = null;
    });

    // UI
    this.scoreText = this.add.text(400, 50, '0 - 0', { 
      fontSize: '64px', 
      color: '#fff',
      fontStyle: '900',
      stroke: '#000',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.timerText = this.add.text(400, 100, 'TIME: 60', { 
      fontSize: '24px', 
      color: '#fff',
      fontStyle: 'bold',
      backgroundColor: 'rgba(0,0,0,0.3)',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5);

    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.onTimerTick,
      callbackScope: this,
      loop: true
    });

    // Listen for sound state
    this.game.events.on('updateMute', (muted: boolean) => {
      this.isMuted = muted;
      this.sound.mute = muted;
    });
  }

  update() {
    const speed = 350;
    let vx = 0;
    let vy = 0;

    // Keyboard Movement
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -speed;
    else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = speed;
    
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -speed;
    else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = speed;

    // Touch Movement (Overrides keyboard if active)
    if (this.targetPointer) {
      const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.targetPointer.x, this.targetPointer.y);
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.targetPointer.x, this.targetPointer.y);
      if (dist > 20) {
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
      }
    }

    this.player.setVelocity(vx, vy);

    // AI Logic: Smart Defense & Attack
    this.updateAI();
  }

  private updateAI() {
    const aiSpeed = 240;
    const defenseX = 650;
    
    if (this.ball.x > 350) {
      // Offensive Mode: Chasing the ball
      const angle = Phaser.Math.Angle.Between(this.opponent.x, this.opponent.y, this.ball.x, this.ball.y);
      this.opponent.setVelocity(Math.cos(angle) * aiSpeed, Math.sin(angle) * aiSpeed);
    } else {
      // Defensive Mode: Returning to guard area
      const dist = Phaser.Math.Distance.Between(this.opponent.x, this.opponent.y, defenseX, this.ball.y);
      if (dist > 20) {
        const angle = Phaser.Math.Angle.Between(this.opponent.x, this.opponent.y, defenseX, this.ball.y);
        this.opponent.setVelocity(Math.cos(angle) * (aiSpeed * 0.7), Math.sin(angle) * (aiSpeed * 0.7));
      } else {
        this.opponent.setVelocity(0);
      }
    }
  }

  handleHit(actor: any, ball: any) {
    const angle = Phaser.Math.Angle.Between(actor.x, actor.y, ball.x, ball.y);
    const force = 500;
    this.physics.velocityFromRotation(angle, force, ball.body.velocity);
    
    // Impact feedback
    this.cameras.main.shake(100, 0.005);
  }

  scoreGoal(winner: 'player' | 'ai') {
    if (winner === 'player') this.score.player++;
    else this.score.ai++;

    this.scoreText.setText(`${this.score.player} - ${this.score.ai}`);
    this.cameras.main.flash(500, winner === 'player' ? 0x00ff00 : 0xff0000);
    
    this.resetBall();
  }

  resetBall() {
    this.ball.setPosition(400, 300);
    this.ball.setVelocity(0);
    this.player.setPosition(200, 300);
    this.opponent.setPosition(600, 300);
    this.targetPointer = null;
  }

  onTimerTick() {
    this.timeLeft--;
    this.timerText.setText(`TIME: ${this.timeLeft}`);
    
    if (this.timeLeft <= 0) {
      this.game.events.emit('gameOver', this.score);
    }
  }
}