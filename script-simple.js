const weightClassesMen = [
    '-60 kg', '-66 kg', '-73 kg', '-81 kg', '-90 kg', '-100 kg', '+100 kg'
];

const weightClassesWomen = [
    '-48 kg', '-52 kg', '-57 kg', '-63 kg', '-70 kg', '-78 kg', '+78 kg'
];

const weightClassesMixed = [
    '-57 kg', '-70 kg', '-73 kg', '-90 kg', '+90 kg'
];

let currentWeightClasses = weightClassesMen;
let customChoices = [];
let isSpinning = false;
let animationId = null;
let currentPosition = 0;
let selectedIndex = 0;

const weightListElement = document.getElementById('weightList');
const spinButton = document.getElementById('spinButton');
const resultElement = document.getElementById('result');
const genderRadios = document.querySelectorAll('input[name="gender"]');
const choicesTextarea = document.getElementById('choicesTextarea');
const updateChoicesButton = document.getElementById('updateChoices');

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
        case 'custom':
            currentWeightClasses = customChoices.length > 0 ? customChoices : ['選択肢を入力してください'];
            break;
    }
    
    displayWeightClasses();
    currentPosition = 0;
    updatePosition();
}

function displayWeightClasses() {
    weightListElement.innerHTML = '';
    
    // 前後に余分な要素を追加して無限ループ感を演出（10サイクル分）
    const cycles = 10;
    const extendedList = [];
    
    // 最後の2つを最初に追加
    extendedList.push(...currentWeightClasses.slice(-2));
    
    // メインのリストを複数回追加
    for (let i = 0; i < cycles; i++) {
        extendedList.push(...currentWeightClasses);
    }
    
    // 最初の2つを最後に追加
    extendedList.push(...currentWeightClasses.slice(0, 2));
    
    extendedList.forEach((weight, index) => {
        const div = document.createElement('div');
        div.className = 'weight-item';
        div.dataset.index = index % currentWeightClasses.length;
        div.dataset.weight = weight;
        div.textContent = weight;
        weightListElement.appendChild(div);
    });
    
    updateActiveItem();
}

function updatePosition() {
    // 1要素が100pxなので、その分だけ移動
    const offset = -currentPosition * 100;
    // 初期位置を2要素分下げる（余分に追加した分）
    // さらに50px下げて要素の中心が中央線に来るようにする
    const initialOffset = -200 + 50;
    weightListElement.style.transform = `translateY(${offset + initialOffset}px)`;
}

function updateActiveItem() {
    const items = document.querySelectorAll('.weight-item');
    const centerIndex = Math.round(currentPosition) + 2; // 余分な要素の分を考慮
    
    items.forEach((item, index) => {
        item.classList.remove('active', 'near');
        
        const distance = Math.abs(index - centerIndex);
        if (distance === 0) {
            item.classList.add('active');
        } else if (distance === 1) {
            item.classList.add('near');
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
    
    // 最終的に選ばれる階級を決定
    selectedIndex = Math.floor(Math.random() * currentWeightClasses.length);
    
    // 現在の位置をリセット（長時間使用した場合の位置ずれを防ぐ）
    if (currentPosition > currentWeightClasses.length * 3) {
        currentPosition = currentPosition % currentWeightClasses.length;
        updatePosition();
    }
    
    // 総移動量を計算（2-3周分）
    const cycles = 2 + Math.random();
    const totalMove = Math.floor(cycles * currentWeightClasses.length);
    
    // ターゲット位置を計算
    // extendedListでの実際の位置を考慮
    // 最初に2要素分の余分な要素があるので、選択されたインデックス+2の位置から
    // 複数サイクル分進んだ位置に移動
    const targetPosition = 2 + selectedIndex + totalMove;
    
    console.log('選択された階級:', currentWeightClasses[selectedIndex]);
    console.log('目標位置:', targetPosition);
    
    const duration = 6000; // 6秒に延長
    const startTime = performance.now();
    const startPosition = currentPosition;
    
    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // 単一の滑らかなイージング関数を適用
        const easedProgress = easeOutQuart(progress);
        
        // 現在の位置を計算
        currentPosition = startPosition + (targetPosition - startPosition) * easedProgress;
        
        // 位置を更新
        updatePosition();
        updateActiveItem();
        
        if (progress < 1) {
            animationId = requestAnimationFrame(animate);
        } else {
            // アニメーション完了
            currentPosition = targetPosition;
            updatePosition();
            updateActiveItem();
            stopSpin();
        }
    }
    
    animationId = requestAnimationFrame(animate);
}

function stopSpin() {
    isSpinning = false;
    spinButton.disabled = false;
    spinButton.textContent = 'SPIN';
    
    // 最終的な微調整アニメーション（中央にピッタリ合わせる）
    const finalPosition = Math.round(currentPosition);
    if (currentPosition !== finalPosition) {
        const adjustDuration = 500; // 0.5秒でゆっくり微調整
        const adjustStart = performance.now();
        const startPos = currentPosition;
        
        function adjustAnimate(time) {
            const elapsed = time - adjustStart;
            const progress = Math.min(elapsed / adjustDuration, 1);
            
            currentPosition = startPos + (finalPosition - startPos) * progress;
            updatePosition();
            updateActiveItem();
            
            if (progress < 1) {
                requestAnimationFrame(adjustAnimate);
            } else {
                finishSpin();
            }
        }
        
        requestAnimationFrame(adjustAnimate);
    } else {
        finishSpin();
    }
}

function finishSpin() {
    // 選択された階級を表示
    const selectedWeight = currentWeightClasses[selectedIndex];
    resultElement.textContent = `選ばれた階級: ${selectedWeight}`;
    resultElement.classList.add('show');
    
    console.log('停止位置:', currentPosition);
    console.log('選択されたインデックス:', selectedIndex);
    console.log('選択された階級:', selectedWeight);
    
    // 中央の要素を確認（デバッグ）
    const items = document.querySelectorAll('.weight-item');
    const centerIndex = Math.round(currentPosition) + 2;
    if (items[centerIndex]) {
        console.log('中央の要素:', items[centerIndex].textContent);
    }
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

spinButton.addEventListener('click', startSpin);

function updateCustomChoices() {
    const textValue = choicesTextarea.value.trim();
    if (textValue) {
        customChoices = textValue.split('\n').filter(choice => choice.trim() !== '');
    } else {
        customChoices = [];
    }
    
    // カスタムモードが選択されている場合は表示を更新
    const selectedGender = document.querySelector('input[name="gender"]:checked').value;
    if (selectedGender === 'custom') {
        updateWeightClasses();
    }
}

genderRadios.forEach(radio => {
    radio.addEventListener('change', updateWeightClasses);
});

updateChoicesButton.addEventListener('click', updateCustomChoices);

choicesTextarea.addEventListener('input', () => {
    const selectedGender = document.querySelector('input[name="gender"]:checked').value;
    if (selectedGender === 'custom') {
        updateCustomChoices();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isSpinning) {
        e.preventDefault();
        startSpin();
    }
});

// 初期表示
updateWeightClasses();