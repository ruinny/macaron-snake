/**
 * 马卡龙贪吃蛇 - 游戏逻辑 (Vanilla JS)
 */

class MacaronSnake {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreDisplay = document.getElementById('score-display');
        this.finalScore = document.getElementById('final-score');
        this.highScoreDisplay = document.getElementById('high-score-display');
        this.currentPlayerDisplay = document.getElementById('current-player-name');
        this.leaderboardList = document.getElementById('leaderboard-list');

        // 颜色定义
        this.colors = {
            snakeHead: '#2E7D32', // 深绿色
            snakeBodyStart: '#4CAF50', // 亮绿色
            snakeBodyEnd: '#A5D6A7', // 浅绿色
            food: '#F44336', // 红色苹果
            leaf: '#43A047', // 绿叶
            grid: '#F0F0F0',
            background: '#FDFCFB'
        };

        // 游戏设置
        this.gridSize = 20;
        this.tileCount = 0; // 稍后根据 canvas 调整
        this.velocity = { x: 0, y: 0 };
        this.nextVelocity = { x: 0, y: 0 };
        this.snake = [];
        this.food = { x: 5, y: 5 };
        this.score = 0;
        this.playerName = '匿名玩家';
        this.isGameOver = false;
        this.gameLoopRef = null;
        this.lastRenderTime = 0;
        this.speed = 10; // 每秒步数

        this.init();
    }

    init() {
        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();
        this.setupEventListeners();
        this.loadHighScore();
        this.showScreen('start-screen');
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        // 保持正方形或自适应并取 Grid 倍数
        const size = Math.floor(Math.min(rect.width - 40, rect.height - 120) / this.gridSize) * this.gridSize;
        this.canvas.width = size;
        this.canvas.height = size;
        this.tileCount = size / this.gridSize;
    }

    setupEventListeners() {
        // 键盘监听
        window.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    if (this.velocity.y !== 1) this.nextVelocity = { x: 0, y: -1 };
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    if (this.velocity.y !== -1) this.nextVelocity = { x: 0, y: 1 };
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    if (this.velocity.x !== 1) this.nextVelocity = { x: -1, y: 0 };
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    if (this.velocity.x !== -1) this.nextVelocity = { x: 1, y: 0 };
                    break;
            }
        });

        // 按钮监听
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('show-leaderboard-btn').addEventListener('click', () => this.showLeaderboard());
        document.getElementById('close-leaderboard-btn').addEventListener('click', () => this.showScreen('start-screen'));
    }

    startGame() {
        const nameInput = document.getElementById('username').value.trim();
        this.playerName = nameInput || '甜心玩家';
        this.currentPlayerDisplay.textContent = this.playerName;

        // 重置状态
        this.snake = [
            { x: 10, y: 10 },
            { x: 10, y: 11 },
            { x: 10, y: 12 }
        ];
        this.velocity = { x: 0, y: -1 };
        this.nextVelocity = { x: 0, y: -1 };
        this.score = 0;
        this.speed = 10;
        this.isGameOver = false;
        this.scoreDisplay.textContent = '0';
        this.placeFood();

        this.showScreen('none');

        if (this.gameLoopRef) cancelAnimationFrame(this.gameLoopRef);
        this.lastRenderTime = 0;
        this.gameLoopRef = requestAnimationFrame((t) => this.gameLoop(t));
    }

    gameLoop(currentTime) {
        if (this.isGameOver) return;

        this.gameLoopRef = requestAnimationFrame((t) => this.gameLoop(t));

        const secondsSinceLastRender = (currentTime - this.lastRenderTime) / 1000;
        if (secondsSinceLastRender < 1 / this.speed) return;

        this.lastRenderTime = currentTime;
        this.update();
        this.draw();
    }

    update() {
        this.velocity = { ...this.nextVelocity };

        const head = { x: this.snake[0].x + this.velocity.x, y: this.snake[0].y + this.velocity.y };

        // 边界碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }

        // 自身碰撞
        if (this.snake.some((segment, index) => index !== 0 && segment.x === head.x && segment.y === head.y)) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        // 吃食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreDisplay.textContent = this.score;
            this.placeFood();
            // 加速
            if (this.score % 50 === 0) this.speed += 1;
        } else {
            this.snake.pop();
        }
    }

    draw() {
        // 清除背景并绘制精细网格
        this.ctx.fillStyle = this.colors.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制淡灰色网格线
        this.ctx.strokeStyle = this.colors.grid;
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.tileCount; i++) {
            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
        }

        // 设置全局阴影（用于提升细节）
        this.ctx.shadowBlur = 4;
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        this.ctx.shadowOffsetX = 2;
        this.ctx.shadowOffsetY = 2;

        // 画蛇
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // 蛇头：绘制稍微大一点的圆角矩形，并增加眼睛
                this.ctx.fillStyle = this.colors.snakeHead;
                this.drawRoundedRect(
                    segment.x * this.gridSize + 0.5,
                    segment.y * this.gridSize + 0.5,
                    this.gridSize - 1,
                    this.gridSize - 1,
                    8
                );

                // 绘制眼睛 (根据移动方向调整位置)
                this.ctx.fillStyle = 'white';
                this.ctx.shadowBlur = 0; // 眼睛不需要阴影
                this.ctx.shadowOffsetX = 0;
                this.ctx.shadowOffsetY = 0;

                const eyeSize = 3;
                const offset = 5;

                // 左眼
                this.ctx.beginPath();
                this.ctx.arc(segment.x * this.gridSize + offset, segment.y * this.gridSize + offset, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
                // 右眼
                this.ctx.beginPath();
                this.ctx.arc(segment.x * this.gridSize + this.gridSize - offset, segment.y * this.gridSize + offset, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();

                // 还原阴影设置给身体使用
                this.ctx.shadowBlur = 4;
                this.ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
                this.ctx.shadowOffsetX = 2;
                this.ctx.shadowOffsetY = 2;
            } else {
                // 蛇身：插值渐变色
                const ratio = index / this.snake.length;
                this.ctx.fillStyle = this.interpolateColor(this.colors.snakeBodyStart, this.colors.snakeBodyEnd, ratio);
                this.drawRoundedRect(
                    segment.x * this.gridSize + 1.5,
                    segment.y * this.gridSize + 1.5,
                    this.gridSize - 3,
                    this.gridSize - 3,
                    6
                );
            }
        });

        // 画食物（苹果）
        const fx = this.food.x * this.gridSize + this.gridSize / 2;
        const fy = this.food.y * this.gridSize + this.gridSize / 2;
        const radius = this.gridSize / 2 - 2;

        // 苹果投影
        this.ctx.shadowBlur = 6;
        this.ctx.shadowColor = 'rgba(244, 67, 54, 0.3)';

        // 苹果主体
        this.ctx.beginPath();
        this.ctx.fillStyle = this.colors.food;
        this.ctx.arc(fx, fy, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // 苹果顶部的叶子
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.fillStyle = this.colors.leaf;
        this.ctx.beginPath();
        this.ctx.ellipse(fx, fy - radius + 2, 4, 2, -Math.PI / 4, 0, Math.PI * 2);
        this.ctx.fill();

        // 苹果高光
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.beginPath();
        this.ctx.arc(fx - radius / 3, fy - radius / 3, radius / 4, 0, Math.PI * 2);
        this.ctx.fill();

        // 重置阴影
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
    }

    // 辅助方法：颜色插值
    interpolateColor(color1, color2, factor) {
        const hex = (x) => {
            const s = x.toString(16);
            return s.length === 1 ? '0' + s : s;
        };
        const r1 = parseInt(color1.substring(1, 3), 16);
        const g1 = parseInt(color1.substring(3, 5), 16);
        const b1 = parseInt(color1.substring(5, 7), 16);

        const r2 = parseInt(color2.substring(1, 3), 16);
        const g2 = parseInt(color2.substring(3, 5), 16);
        const b2 = parseInt(color2.substring(5, 7), 16);

        const r = Math.round(r1 + factor * (r2 - r1));
        const g = Math.round(g1 + factor * (g2 - g1));
        const b = Math.round(b1 + factor * (b2 - b1));

        return `#${hex(r)}${hex(g)}${hex(b)}`;
    }

    drawRoundedRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
        this.ctx.fill();
    }

    placeFood() {
        let newX, newY;
        while (true) {
            newX = Math.floor(Math.random() * this.tileCount);
            newY = Math.floor(Math.random() * this.tileCount);
            // 不能生成在蛇身上
            const onSnake = this.snake.some(segment => segment.x === newX && segment.y === newY);
            if (!onSnake) break;
        }
        this.food = { x: newX, y: newY };
    }

    gameOver() {
        this.isGameOver = true;
        this.finalScore.textContent = this.score;
        this.saveScore();
        this.showScreen('game-over-screen');
    }

    showScreen(id) {
        document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
        if (id !== 'none') {
            document.getElementById(id).classList.remove('hidden');
        }
    }

    loadHighScore() {
        const leaderboard = JSON.parse(localStorage.getItem('macaron_leaderboard') || '[]');
        const max = leaderboard.length > 0 ? Math.max(...leaderboard.map(i => i.score)) : 0;
        this.highScoreDisplay.textContent = max;
    }

    saveScore() {
        let leaderboard = JSON.parse(localStorage.getItem('macaron_leaderboard') || '[]');
        leaderboard.push({ name: this.playerName, score: this.score, date: new Date().toLocaleDateString() });
        // 排序并取前10
        leaderboard.sort((a, b) => b.score - a.score);
        leaderboard = leaderboard.slice(0, 10);
        localStorage.setItem('macaron_leaderboard', JSON.stringify(leaderboard));
        this.loadHighScore();
    }

    showLeaderboard() {
        const leaderboard = JSON.parse(localStorage.getItem('macaron_leaderboard') || '[]');
        this.leaderboardList.innerHTML = leaderboard.length
            ? leaderboard.map((item, index) => `
                <li>
                    <span>#${index + 1} ${item.name}</span>
                    <span>${item.score}</span>
                </li>
              `).join('')
            : '<li>暂无记录，快去创造辉煌吧!</li>';
        this.showScreen('leaderboard-screen');
    }
}

// 启动游戏
window.onload = () => {
    new MacaronSnake();
};
