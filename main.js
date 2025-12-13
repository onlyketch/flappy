const gameWidth = document.body.clientWidth;
const gameHeight = document.body.clientHeight;
const gameElement = document.getElementById('game');

Crafty.init(gameWidth, gameHeight, gameElement);
Crafty.timer.FPS(60);
Crafty.timer.steptype('variable');
Crafty.pixelart(true);


Crafty.defineScene('Loading', function() {
    Crafty.background('#1B0A36');
    Crafty.c('LoadingText', {
        init: function() {
            this.addComponent('2D, DOM, Text, Mouse');
            this.w = 100;
            this.h = 100;
            this.textFont({
                family: 'StarseedPro',
                size: '24px'
            })
            this.textColor('white');
            this.text('loading...');
            this.x = (gameWidth / 2) - (this.w / 2);
            this.y = (gameHeight / 2) - (this.h / 2);
        },
        events: {
            'Click': function() {
                Crafty.load(assetsObj, function() {
                    Crafty.enterScene('Game');
                });
            }
        }
    });
    Crafty.e('LoadingText');
    const assetsObj = {
        'audio': {
            'wing': './sounds/sfx_wing.wav',
            'hit': './sounds/sfx_hit.wav',
            'point': './sounds/sfx_point.wav',
            'die': './sounds/sfx_die.wav'
        }
    }
    
});

Crafty.defineScene('Game', function() {
    Crafty.background('#8881AA');
    const bottomY = gameHeight - 240;
    let gameOver = false;
    let gameScore = 0;

    Crafty.c('Controller', {
        init: function() {
            this.addComponent('2D, WebGL, Mouse');
            this.w = gameWidth;
            this.h = gameHeight;
        },
        events: {
            'Click': function() {
                if (!gameOver) {
                    Crafty('Bird').jump();
                    Crafty.audio.play('wing');
                }
            },
            'PushPipes': function() {
                createGroupPipes();
            }
        }
    });
    
    Crafty.c('Bird', {
        init: function() {
            this.addComponent('2D, WebGL, Color, Gravity, Jumper, Collision');
            this.w = 48;
            this.h = 48;
            this.color('#FFCF6D');
            this.x = 120;
            this.y = 260;
            this.gravityConst(860);
            this.gravity('Platform');
            this.jumpSpeed(400);
            this.checkHits('Pipe');
            this.z = 20;
        },
        events: {
            'CheckJumping': function() {
                this.canJump = true;
            },
            'HitOn': function() {
                if (!gameOver) {
                    gameOver = true;
                    Crafty.audio.play('hit');
                }
            },
            'LandedOnGround': function() {
                if (!gameOver) {
                    gameOver = true;
                    Crafty.audio.play('hit');
                } 
            }
        }
    });
    
    Crafty.c('Platform', {
        init: function() {
            this.addComponent('2D, WebGL, Color');
            this.w = gameWidth;
            this.h = 48;
            this.y = bottomY;
            this.color('#1B0A36');
        }
    });
    
    Crafty.c('Pipe', {
        init: function() {
            this.addComponent('2D, WebGL, Color, Motion, Collision');
            this.w = 64;
            this.x = gameWidth;
            this.color('#19698C');
            this.vx = -140;
        },
        size: function(height, y) {
            this.h = height;
            this.y = y;
        },
        events: {
            'UpdateFrame': function() {
                if (gameOver) this.vx = 0;
                if (this.x < -this.w) {
                    this.destroy();
                }
            }
        }
    });
    
    Crafty.c('ScoreText', {
        init: function() {
            this.addComponent('2D, DOM, Text');
            this.w = 100;
            this.h = 100;
            this.x = (gameWidth / 2) - (this.w / 2);
            this.y = 100;
            this.textColor('white');
            this.textAlign('center');
            this.textFont({
                family: 'StarseedPro',
                size: '48px',
            })
            this.text(function() { return gameScore });
            this.dynamicTextGeneration(true);
        }
    });
    
    Crafty.c('UpScore', {
        init: function() {
            this.addComponent('2D, WebGL, Motion, Collision');
            this.w = 4;
            this.h = 120;
            this.x = gameWidth + 80;
            this.vx = -140;
            this.checkHits('Bird');
        },
        place: function(y) {
            this.y = y;
        },
        events: {
            'UpdateFrame': function() {
                if (gameOver) this.vx = 0;
            },
            'HitOn': function() {
                gameScore++;
                Crafty.audio.play('point');
                this.destroy();
            }
        }
    });
    
    Crafty.c('ButtonRestart', {
        init: function() {
            this.addComponent('2D, Canvas, Color, Text, Mouse');
            this.w = 170;
            this.h = 56;
            this.x = (gameWidth / 2) - (this.w / 2);
            this.y = (gameHeight / 2) - 100;
            this.color('#E96559');
        },
        events: {
            'Click': function() {
                Crafty.enterScene('Loading');
            }
        }
    });
    
    function createGroupPipes() {
        const pipeGap = 192;
        const rndHeight = Crafty.math.randomInt(140, 380);
        Crafty.e('Pipe').size(rndHeight, 0);
        Crafty.e('UpScore').place(rndHeight + 32);
        let nextPipeY = rndHeight + pipeGap;
        let nextPipeHeight = bottomY - nextPipeY;
        Crafty.e('Pipe').size(nextPipeHeight, nextPipeY);
    }
    
    function push() {
        if (gameOver) {
            timer.cancelDelay(push);
            Crafty.e('Delay').delay(function() {
                Crafty.e('ButtonRestart');
            }, 200, 0);
            return;
        } 
        Crafty('Controller').trigger('PushPipes');
    }
    
    Crafty.e('Controller');
    Crafty.e('Bird');
    Crafty.e('Platform');
    Crafty.e('ScoreText');
    
    const timer = Crafty.e('Delay').delay(push, 1600, -1);
});

Crafty.scene('Loading');


