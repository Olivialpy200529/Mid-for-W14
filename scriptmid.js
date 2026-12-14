document.addEventListener('DOMContentLoaded', () => {
    const modeSelect = document.querySelector('#modeSelect');
    const thornsLayer = document.querySelector('#thorns-layer');
    const flower = document.querySelector('#flower');
    const statusText = document.querySelector('#status-text');
    const resetBtn = document.querySelector('#reset-btn');
    const removedCountElem = document.querySelector('#removed-count');
    const remainingCountElem = document.querySelector('#remaining-count');
    const highScoreElem = document.querySelector('#high-score');
    const cactusImg = document.querySelector('#cactus-img');
    const pullSound = new Audio('音效.mp3'); 
            pullSound.volume = 0.6;

     let totalThorns = 0;
    let removedThorns = 0;
    let luckyThornIndex = -1;
    let currentThornColor = '#337b42ff'; // 預設刺顏色


const bgMusic = document.querySelector('#bg-music');
const musicCard = document.querySelector('#volume-btn');
const musicIconImg = document.querySelector('#volume-img');

//音量與自動播放
if (bgMusic) {
    bgMusic.volume = 0.4;
    
    bgMusic.play().catch(error => {
        console.log("自動播放被瀏覽器阻擋，等待點擊解鎖");
        if (musicIconImg) musicIconImg.src = 'volume off.png';
        
        const unlock = () => {
            bgMusic.play().then(() => {
                if (musicIconImg) musicIconImg.src = 'volume on.png';
                document.removeEventListener('click', unlock);
            });
        };
        document.addEventListener('click', unlock);
    });
}

// 音量按鈕設定
if (musicCard) {
    musicCard.addEventListener('click', (e) => {
        e.stopPropagation();
        console.log("成功點擊音量按鈕"); 

        if (!bgMusic) {
            alert("錯誤");
            return;
        }

        if (bgMusic.paused || bgMusic.muted) {
            bgMusic.muted = false;
            bgMusic.play().then(() => {
                if (musicIconImg) musicIconImg.src = 'volume on.png';
                console.log("成功播放");
            }).catch(error => {
                console.log("播放被瀏覽器阻擋：", error);
                if (musicIconImg) musicIconImg.src = 'volume off.png';
            });
        } else {
            bgMusic.muted = true;
            bgMusic.pause();
            if (musicIconImg) musicIconImg.src = 'volume off.png';
            console.log("已靜音");
        }
    });
}


    // 定義仙人掌軀幹與手臂可放刺的座標範圍（百分比）
   const validZones = [
        { xMin: 42, xMax: 58, yMin: 18, yMax: 35 }, // 頂部中心
        { xMin: 36, xMax: 64, yMin: 35, yMax: 50 }, // 身體中段
        { xMin: 38, xMax: 62, yMin: 50, yMax: 60 }, // 身體下段
        { xMin: 22, xMax: 35, yMin: 38, yMax: 52 }, // 左手臂
        { xMin: 65, xMax: 78, yMin: 36, yMax: 50 }  // 右手臂
    ];
    
let savedMinScore = localStorage.getItem('cactusMinScore');
    let minScore = (savedMinScore !== null) ? parseInt(savedMinScore) : '-';
    
    if (highScoreElem) {
        highScoreElem.textContent = minScore;
    }

    function initGame() {
        thornsLayer.innerHTML = '';
        flower.style.display = 'none';
        removedThorns = 0;
        
        // 隨機產生一定數量的刺
        totalThorns = Math.floor(Math.random() * 9) + 27;
        luckyThornIndex = Math.floor(Math.random() * totalThorns);

        statusText.textContent = '點擊仙人掌身上的刺來拔除它！';

        // 更新計數器
        updateStats();

        // 動態生成刺
        for (let i = 0; i < totalThorns; i++) {
            createThorn(i);
        }
    }

    function createThorn(index) {
        const thorn = document.createElement('div');
        thorn.classList.add('thorn');

        // 平均分配刺的區域
        const zone = validZones[index % validZones.length];
        const x = Math.floor(Math.random() * (zone.xMax - zone.xMin)) + zone.xMin;
        const y = Math.floor(Math.random() * (zone.yMax - zone.yMin)) + zone.yMin;

        thorn.style.left = `${x}%`;
        thorn.style.top = `${y}%`;

        // 套用原始色的刺
        thorn.style.borderBottom = `16px solid ${currentThornColor}`;

        // 隨機旋轉角度
        const randomAngle = Math.floor(Math.random() * 360);
        thorn.style.transform = `rotate(${randomAngle}deg)`;

        // 點擊刺的事件
        thorn.addEventListener('click', () => {
            pullSound.currentTime = 0;
    pullSound.play().catch(error => {
        console.log("音效播放被瀏覽器阻擋或失敗：", error);
    });
            thorn.remove(); 
            removedThorns++; 
            updateStats(); 
            if (index === luckyThornIndex) {
                flower.style.display = 'block';
                statusText.textContent = `🌸 太棒了！🌸\n 🌸 你用 ${removedThorns} 次拔到了幸運刺，仙人掌開花了！🌸`;
                if (minScore === '-' || removedThorns < minScore) {
                    minScore = removedThorns;
                    if (highScoreElem) {
                        highScoreElem.textContent = minScore;
                    }
                    localStorage.setItem('cactusMinScore', minScore);
                }
            } else {
                const left = totalThorns - removedThorns;
                if (left > 0) {
                    statusText.textContent = `成功拔除一根刺！還剩下 ${left} 根...`;
                } else {
                    statusText.textContent = '所有刺都拔光了！挑戰成功(？';
                }
            }
        });

        thornsLayer.appendChild(thorn);
    }


    // 更新計數器
    function updateStats() {
        removedCountElem.textContent = removedThorns; 
        remainingCountElem.textContent = totalThorns - removedThorns; 
    }



    // 背景模式、圖片與刺的顏色切換
    modeSelect.addEventListener('change', function() {
        const selectedMode = modeSelect.value;

        if (selectedMode) {
            document.body.className = `mode-${selectedMode}`;

            if (selectedMode === 'sunset') {
                cactusImg.src = '夕陽.png'; 
                currentThornColor = '#ff8a65';
            } else if (selectedMode === 'night') {
                cactusImg.src = '派對.png'; 
                currentThornColor = '#ba68c8'; 
            } else if (selectedMode === 'space') {
                cactusImg.src = '宇宙.png'; 
                currentThornColor = '#64b5f6'; 
            } else {
                cactusImg.src = '預設.png'; 
                currentThornColor = '#337b42ff'; 
            }

            initGame(); // 切換模式時重新生成對應顏色的刺
        }

    });

    // 重新開始按鈕事件
    resetBtn.addEventListener('click', initGame);

    // 重置遊戲
    initGame();
});

//music resourse: pixabay, free to use
//picture resourse: pinterest