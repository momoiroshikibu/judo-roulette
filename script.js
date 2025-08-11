const weightClassesMen = [
    '-60 kg', '-66 kg', '-73 kg', '-81 kg', '-90 kg', '-100 kg', '+100 kg'
];

const weightClassesWomen = [
    '-48 kg', '-52 kg', '-57 kg', '-63 kg', '-70 kg', '-78 kg', '+78 kg'
];

const weightClassesMixed = [
    '-57 kg', '-70 kg', '-73 kg', '-90 kg', '+90 kg'
];

let currentWeightClasses = weightClassesMixed;
let isSpinning = false;
let currentPosition = 0;  // 現在の表示位置（度数）
let animationId = null;
let selectedIndex = 0;

const weightClassesElement = document.getElementById('weightClasses');
const spinButton = document.getElementById('spinButton');
const resultElement = document.getElementById('result');
const genderRadios = document.querySelectorAll('input[name="gender"]');

function updateWeightClasses() {
    const selectedGender = document.querySelector('input[name="gender"]:checked').value;
    
    switch(selectedGender) {
        case 'men':
            currentWeightClasses = weightClassesMen;
            break;
        case 'women':
            currentWeightClasses = weightClassesWomen;
            break;
        case 'mixed':
            currentWeightClasses = weightClassesMixed;
            break;
    }
    
    displayWeightClasses();
    currentPosition = 0;
    selectedIndex = 0;
    weightClassesElement.style.transform = `rotateX(0deg)`;
    updateVisibility(0);
}

function displayWeightClasses() {
    weightClassesElement.innerHTML = '';
    
    const radius = 80;  // 半径をさらに小さくして要素間を詰める
    const angleStep = 360 / currentWeightClasses.length;
    
    // 3回分の要素を作成して無限ループ感を演出
    for (let cycle = 0; cycle < 3; cycle++) {
        currentWeightClasses.forEach((weight, index) => {
            const div = document.createElement('div');
            div.className = 'weight-class';
            div.dataset.weight = weight;
            div.dataset.index = index;
            div.textContent = weight;
            
            const globalIndex = cycle * currentWeightClasses.length + index;
            const angle = globalIndex * angleStep;
            
            const colorIndex = index % 5;
            const colors = ['#9d8ec7', '#5bc8d4', '#f497da', '#5bc8d4', '#9d8ec7'];
            div.style.color = colors[colorIndex];
            
            // 円筒状に配置
            div.style.transform = `rotateX(${angle}deg) translateZ(${radius}px)`;
            
            weightClassesElement.appendChild(div);
        });
    }
    
    updateVisibility(0);
}

function updateVisibility(rotation) {
    const items = document.querySelectorAll('.weight-class');
    const normalizedRotation = ((rotation % 360) + 360) % 360;
    
    items.forEach((item, index) => {
        const angleStep = 360 / currentWeightClasses.length;
        const itemAngle = (index * angleStep) % 360;
        
        // 現在の回転角度との差を計算
        let angleDiff = (itemAngle - normalizedRotation + 360) % 360;
        if (angleDiff > 180) angleDiff = 360 - angleDiff;
        
        item.classList.remove('visible', 'near', 'far', 'hidden');
        
        if (angleDiff < 30) {
            item.classList.add('visible');
        } else if (angleDiff < 60) {
            item.classList.add('near');
        } else if (angleDiff < 90) {
            item.classList.add('far');
        } else {
            item.classList.add('hidden');
        }
    });
}

function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
}

function startSpin() {
    if (isSpinning) return;
    
    isSpinning = true;
    spinButton.disabled = true;
    spinButton.textContent = 'SPINNING...';
    resultElement.classList.remove('show');
    resultElement.textContent = '';
    
    // ランダムな位置でルーレットを開始（結果は停止位置で決まる）
    const angleStep = 360 / currentWeightClasses.length;
    
    console.log('=== ルーレット開始 ===');
    console.log('階級数:', currentWeightClasses.length);
    console.log('各階級の角度ステップ:', angleStep);
    
    // 目標位置を計算
    const rotations = 3 + Math.random(); // 3-4回転
    
    // 完全にランダムな停止位置
    const randomStopPosition = Math.random() * 360; // 0-360度のランダムな位置
    const targetAngle = rotations * 360 + randomStopPosition;
    
    console.log('現在位置:', currentPosition);
    console.log('ランダム停止角度:', randomStopPosition);
    console.log('目標角度（回転込み）:', targetAngle);
    console.log('回転数:', rotations);
    
    const duration = 5000 + Math.random() * 1000; // 5-6秒
    const startTime = performance.now();
    const startPosition = currentPosition;
    
    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // より滑らかなイージング（最後により強い減速）
        let easedProgress;
        if (progress < 0.7) {
            // 最初の70%は普通の減速
            easedProgress = easeOutQuart(progress / 0.7) * 0.9;
        } else {
            // 最後の30%は強い減速
            const lastProgress = (progress - 0.7) / 0.3;
            easedProgress = 0.9 + easeOutQuart(lastProgress) * 0.1;
        }
        
        // 現在の位置を計算
        currentPosition = startPosition + (targetAngle - startPosition) * easedProgress;
        
        // 回転を適用
        weightClassesElement.style.transform = `rotateX(${-currentPosition}deg)`;
        
        // 可視性を更新
        updateVisibility(currentPosition);
        
        if (progress < 1) {
            animationId = requestAnimationFrame(animate);
        } else {
            // 最終位置を正確に設定
            currentPosition = targetAngle;
            weightClassesElement.style.transform = `rotateX(${-currentPosition}deg)`;
            stopSpin();
        }
    }
    
    animationId = requestAnimationFrame(animate);
}

function stopSpin() {
    isSpinning = false;
    spinButton.disabled = false;
    spinButton.textContent = 'SPIN';
    
    console.log('=== ルーレット停止 ===');
    console.log('最終位置:', currentPosition);
    
    // 実際に中央に表示されている要素を確認
    const angleStep = 360 / currentWeightClasses.length;
    const normalizedPosition = ((currentPosition % 360) + 360) % 360;
    const visibleIndex = Math.round(normalizedPosition / angleStep) % currentWeightClasses.length;
    
    console.log('正規化された角度:', normalizedPosition);
    console.log('実際に表示されているインデックス:', visibleIndex);
    
    // 実際にvisibleな要素から最も中央に近いものを選択
    const items = document.querySelectorAll('.weight-class');
    let centerElement = null;
    let selectedActualIndex = visibleIndex;
    
    // visibleな要素の中で最初に見つかったものを採用
    items.forEach((item) => {
        if (item.classList.contains('visible') && !centerElement) {
            if (item.dataset.index == visibleIndex) {
                centerElement = item;
                selectedActualIndex = parseInt(item.dataset.index);
            }
        }
    });
    
    // 実際に表示されている階級を採用
    const selectedWeight = currentWeightClasses[selectedActualIndex];
    console.log('選択された階級:', selectedWeight);
    resultElement.textContent = `選ばれた階級: ${selectedWeight}`;
    resultElement.classList.add('show');
    
    // 選択された要素をハイライト
    items.forEach(item => {
        item.classList.remove('highlight');
        if (item.dataset.index == selectedActualIndex && item.classList.contains('visible')) {
            item.classList.add('highlight');
        }
    });
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

spinButton.addEventListener('click', startSpin);

genderRadios.forEach(radio => {
    radio.addEventListener('change', updateWeightClasses);
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isSpinning) {
        e.preventDefault();
        startSpin();
    }
});

updateWeightClasses();