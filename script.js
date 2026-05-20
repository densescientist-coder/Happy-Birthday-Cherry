const c = document.getElementById('c');
const ctx = c.getContext('2d');

let w = c.width = window.innerWidth;
let h = c.height = window.innerHeight;

let hw = w / 2; 
let hh = h / 2; 

const opts = {
    strings: ['HAPPY', 'BIRTHDAY', 'CHERRY!'],
    charSize: 30,
    charSpacing: 35,
    lineHeight: 40,
    
    cx: w / 2,
    cy: h / 2,
    
    fireworkPrevPoints: 10,
    fireworkBaseLineWidth: 5,
    fireworkAddedLineWidth: 8,
    fireworkSpawnTime: 200,
    
    fireworkBaseReachTime: 30,
    fireworkAddedReachTime: 30,
    fireworkCircleBaseSize: 20,
    fireworkCircleAddedSize: 10,
    fireworkCircleBaseTime: 30,
    fireworkCircleAddedTime: 10,
    
    fireworkBaseBands: 5,
    fireworkAddedBands: 5,
    fireworkBaseShards: 5,
    fireworkAddedShards: 5,
    
    fireworkShardPrevPoints: 3,
    fireworkShardBaseVel: 4,
    fireworkShardAddedVel: 3,
    fireworkShardBaseSize: 3,
    fireworkShardAddedSize: 3,
    
    gravity: 0.1,
    upFlow: -1.5,
    
    letterContemplatingWaitTime: 360,
    balloonSpawnTime: 20,
    balloonBaseInflateTime: 10,
    balloonAddedInflateTime: 10,
    balloonBaseSize: 20,
    balloonAddedSize: 20,
    
    balloonBaseVel: 2,
    balloonAddedVel: 4,
    balloonBaseRadian: -(Math.PI / 2 - 0.5),
    balloonAddedRadian: -1
};

const maxStrLength = Math.max(...opts.strings.map(s => s.length));
const calc = {
    totalWidth: opts.charSpacing * maxStrLength
};

const Tau = Math.PI * 2;
const TauQuarter = Tau / 4;

let letters = [];

ctx.font = opts.charSize + 'px Verdana';

function Letter(char, x, y) {
    this.char = char;
    this.x = x;
    this.y = y;
    
    this.dx = -ctx.measureText(char).width / 2;
    this.dy = opts.charSize / 2;
    
    this.fireworkDy = this.y - hh;
    
    let hue = (x / calc.totalWidth) * 360;
    
    this.color = 'hsl(hue, 80%, 50%)'.replace('hue', hue);
    this.lightAlphaColor = 'hsla(hue, 80%, L%, alp)'.replace('hue', hue);
    this.lightColor = 'hsl(hue, 80%, L%)'.replace('hue', hue);
    this.alphaColor = 'hsla(hue, 80%, 50%, alp)'.replace('hue', hue);
    
    this.reset();
}

Letter.prototype.reset = function() {
    this.phase = 'firework';
    this.tick = 0;
    this.spawned = false;
    this.spawningTime = opts.fireworkSpawnTime * Math.random() | 0;
    this.reachTime = opts.fireworkBaseReachTime + opts.fireworkAddedReachTime * Math.random() | 0;
    this.lineWidth = opts.fireworkBaseLineWidth + opts.fireworkAddedLineWidth * Math.random();
    this.prevPoints = [[0, hh, 0]];
};

Letter.prototype.step = function() {
    if (this.phase === 'firework') {
        if (!this.spawned) {
            this.tick++;
            if (this.tick >= this.spawningTime) {
                this.tick = 0;
                this.spawned = true;
            }
        } else {
            this.tick++;
            
            let linearProportion = this.tick / this.reachTime;
            let armonicProportion = Math.sin(linearProportion * TauQuarter);
            
            let x = linearProportion * this.x;
            let y = hh + armonicProportion * this.fireworkDy;
            
            if (this.prevPoints.length > opts.fireworkPrevPoints) this.prevPoints.shift();
            this.prevPoints.push([x, y, linearProportion * this.lineWidth]);
            
            for (let i = 1; i < this.prevPoints.length; ++i) {
                let point = this.prevPoints[i];
                let point2 = this.prevPoints[i - 1];
                
                ctx.strokeStyle = this.alphaColor.replace('alp', i / this.prevPoints.length);
                ctx.lineWidth = point[2] + linearProportion;
                ctx.beginPath();
                ctx.moveTo(point2[0], point2[1]);
                ctx.lineTo(point[0], point[1]);
                ctx.stroke();
            }
            
            if (this.tick >= this.reachTime) {
                this.phase = 'contemplate';
                this.circleFinalSize = opts.fireworkCircleBaseSize + opts.fireworkCircleAddedSize * Math.random();
                this.circleCompleteTime = opts.fireworkCircleBaseTime + opts.fireworkCircleAddedTime * Math.random() | 0;
                this.circleCreating = true;
                this.circleFading = false;
                this.circleFadeTime = opts.fireworkCircleBaseTime + opts.fireworkCircleAddedTime * Math.random() | 0;
                this.tick = 0;
                this.tick2 = 0;
                this.shards = [];
                
                let shardCount = opts.fireworkBaseShards + opts.fireworkAddedShards * Math.random() | 0;
                let angle = Tau / shardCount;
                let cos = Math.cos(angle);
                let sin = Math.sin(angle);
                
                let x1 = 1, y1 = 0;
                
                for (let i = 0; i < shardCount; ++i) {
                    let x2 = x1;
                    x1 = x1 * cos - y1 * sin;
                    y1 = y1 * cos + x2 * sin;
                    
                    this.shards.push(new Shard(this.x, this.y, x1, y1, this.alphaColor));
                }
            }
        }
    } else if (this.phase === 'contemplate') {
        this.tick++;
        
        if (this.circleCreating) {
            this.tick2++;
            let proportion = this.tick2 / this.circleCompleteTime;
            let armonic = -Math.cos(proportion * Math.PI) / 2 + 0.5;
            
            ctx.beginPath();
            let targetLight = (50 + 50 * proportion).toString();
            ctx.fillStyle = this.lightAlphaColor.replace('L', targetLight).replace('alp', proportion);
            ctx.arc(this.x, this.y, armonic * this.circleFinalSize, 0, Tau);
            ctx.fill();
            
            if (this.tick2 >= this.circleCompleteTime) {
                this.tick2 = 0;
                this.circleCreating = false;
                this.circleFading = true;
            }
        } else if (this.circleFading) {
            ctx.fillStyle = this.lightColor.replace('L', '70');
            ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);
            
            this.tick2++;
            let proportion = this.tick2 / this.circleFadeTime;
            let armonic = -Math.cos(proportion * Math.PI) / 2 + 0.5;
            
            ctx.beginPath();
            ctx.fillStyle = this.lightAlphaColor.replace('L', '100').replace('alp', 1 - armonic);
            ctx.arc(this.x, this.y, this.circleFinalSize, 0, Tau);
            ctx.fill();
            
            if (this.tick2 >= this.circleFadeTime) {
                this.circleFading = false;
            }
        } else {
            ctx.fillStyle = this.lightColor.replace('L', '70');
            ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);
        }
        
        for (let i = 0; i < this.shards.length; ++i) {
            this.shards[i].step();
            if (!this.shards[i].alive) {
                this.shards.splice(i, 1);
                --i;
            }
        }
        
        if (this.tick > opts.letterContemplatingWaitTime) {
            this.phase = 'balloon';
            this.tick = 0;
            this.spawning = true;
            this.spawnTime = opts.balloonSpawnTime * Math.random() | 0;
            this.inflating = false;
            this.inflateTime = opts.balloonBaseInflateTime + opts.balloonAddedInflateTime * Math.random() | 0;
            this.size = opts.balloonBaseSize + opts.balloonAddedSize * Math.random() | 0;
            
            let rad = opts.balloonBaseRadian + opts.balloonAddedRadian * Math.random();
            let vel = opts.balloonBaseVel + opts.balloonAddedVel * Math.random();
            
            this.vx = Math.cos(rad) * vel;
            this.vy = Math.sin(rad) * vel;
        }
    } else if (this.phase === 'balloon') {
        ctx.strokeStyle = this.lightColor.replace('L', '80');
        
        if (this.spawning) {
            ctx.fillStyle = this.lightColor.replace('L', '70');
            ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);
            
            if (this.tick > this.spawnTime) {
                this.tick = 0;
                this.spawning = false;
                this.inflating = true;
            }
        } else if (this.inflating) {
            this.tick++;
            let proportion = this.tick / this.inflateTime;
            this.cx = this.x;
            this.cy = this.y - this.size * proportion;
            
            ctx.fillStyle = this.alphaColor.replace('alp', proportion);
            generateBalloonPath(this.cx, this.cy, this.size * proportion);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.cx, this.cy + this.size * proportion);
            ctx.stroke();
            
            ctx.fillStyle = this.lightColor.replace('L', '70');
            ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);
            
            if (this.tick >= this.inflateTime) {
                this.tick = 0;
                this.inflating = false;
            }
        } else {
            this.cx += this.vx;
            this.cy += this.vy + opts.upFlow;
            
            ctx.fillStyle = this.color;
            generateBalloonPath(this.cx, this.cy, this.size);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(this.cx, this.cy + this.size);
            ctx.lineTo(this.cx, this.cy + this.size + 10);
            ctx.stroke();
            
            ctx.fillStyle = this.lightColor.replace('L', '70');
            ctx.fillText(this.char, this.cx + this.dx, this.cy + this.dy);
            
            if (this.cy + this.size < -hh || this.cx + this.size < -hw || this.cx - this.size > hw) {
                this.phase = 'done';
            }
        }
    }
};

function Shard(x, y, vx, vy, color) {
    let vel = opts.fireworkShardBaseVel + opts.fireworkShardAddedVel * Math.random();
    
    this.vx = vx * vel;
    this.vy = vy * vel;
    
    this.x = x;
    this.y = y;
    
    this.prevPoints = [[x, y]];
    this.color = color;
    this.alive = true;
    this.size = opts.fireworkShardBaseSize + opts.fireworkShardAddedSize * Math.random();
}

Shard.prototype.step = function() {
    this.x += this.vx;
    this.y += this.vy += opts.gravity;
    
    if (this.prevPoints.length > opts.fireworkShardPrevPoints) this.prevPoints.shift();
    this.prevPoints.push([this.x, this.y]);
    
    for (let k = 1; k < this.prevPoints.length; ++k) {
        let point = this.prevPoints[k];
        let point2 = this.prevPoints[k - 1];
        
        ctx.strokeStyle = this.color.replace('alp', k / this.prevPoints.length);
        ctx.lineWidth = this.size * (k / this.prevPoints.length);
        ctx.beginPath();
        ctx.moveTo(point2[0], point2[1]);
        ctx.lineTo(point[0], point[1]);
        ctx.stroke();
    }
    
    if (this.y > hh) {
        this.alive = false;
    }
};

function generateBalloonPath(x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - size / 2, y - size / 2, x - size, y + size / 3, x, y + size);
    ctx.bezierCurveTo(x + size, y + size / 3, x + size / 2, y - size / 2, x, y);
}

function anim() {
    window.requestAnimationFrame(anim);
    
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, w, h);
    
    ctx.translate(hw, hh);
    
    let done = true;
    for (let l = 0; l < letters.length; ++l) {
        letters[l].step();
        if (letters[l].phase !== 'done') done = false;
    }
    
    ctx.translate(-hw, -hh);
    
    if (done) {
        for (let l = 0; l < letters.length; ++l) {
            letters[l].reset();
        }
    }
}

for (let i = 0; i < opts.strings.length; ++i) {
    for (let j = 0; j < opts.strings[i].length; ++j) {
        let x = j * opts.charSpacing - (opts.charSpacing * (opts.strings[i].length - 1)) / 2;
        let y = i * opts.lineHeight - (opts.lineHeight * (opts.strings.length - 1)) / 2;
        letters.push(new Letter(opts.strings[i][j], x, y));
    }
}

anim();

window.addEventListener('resize', function() {
    w = c.width = window.innerWidth;
    h = c.height = window.innerHeight;
    
    hw = w / 2;
    hh = h / 2;
    
    ctx.font = opts.charSize + 'px Verdana';
});

// ==========================================
// MODAL POPUP INTERACTIONS LOGIC
// ==========================================
const modal = document.getElementById('messageModal');
const openBtn = document.getElementById('openBtn');
const closeBtn = document.getElementById('closeBtn');

openBtn.addEventListener('click', () => {
    modal.classList.add('show');
});

closeBtn.addEventListener('click', () => {
    modal.classList.remove('show');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('show');
    }
});