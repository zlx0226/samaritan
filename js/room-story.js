(function () {
  'use strict';

  const CFG = window.ROOF_UI_CONFIG;
  const characterKnowledge = window.SAMARITAN_CHARACTER_KNOWLEDGE || {
    analyzedProfiles: new Set()
  };
  window.SAMARITAN_CHARACTER_KNOWLEDGE = characterKnowledge;
  let stage = null;
  let startPrologue = null;
  const roomProgress = {
    seenPortrait: false,
    visitedCorridor: false
  };
  const hqProgress = {
    keyTaken: false,
    corridor901Locked: false
  };
  const phoneProgress = {
    selected: false,
    accepted: false
  };
  const phoneTask = {
    id: 'intercept-bb905-bb1001-bb1104',
    risk: '高危',
    targets: ['BB905', 'BB1001', 'BB1104']
  };
  const desktopTaskProgress = {
    selected: false,
    analyzing: false
  };
  const storyProgress = {
    phoneIntroSeen: false,
    phoneSceneIntroSeen: false,
    computerIntroSeen: false,
    postTaskComputerIntroSeen: false,
    computerExitIntroSeen: false
  };
  const analysisProgress = {
    running: false,
    started: false,
    complete: false,
    completedOnce: false,
    timers: [],
    typeTimer: null,
    dotTimer: null
  };
  const analysisStoryProgress = {
    seen: false,
    active: false,
    finished: false
  };
  const analysisTranscriptTokens = [
    { text: '毛仔', link: true, profile: 'maozi' },
    { text: '，' },
    { text: '你' },
    { text: '想想' },
    { text: '，那' },
    { text: '老太', link: true, profile: 'laotai' },
    { text: '没出' },
    { text: '三日' },
    { text: '就' },
    { text: '咽气了' },
    { text: '，那' },
    { text: '老头', link: true, profile: 'wangzihan' },
    { text: '花得完' },
    { text: '那' },
    { text: '一万多块钱' },
    { text: '吗？' },
    { text: '我们' },
    { text: '叫他' },
    { text: '破财消灾' },
    { text: '，把' },
    { text: '钱' },
    { text: '追回来' },
    { text: '，再' },
    { text: '把他' },
    { text: '杀了。' },
    { text: '老大', link: true, profile: 'boss' },
    { text: '息了' },
    { text: '怒' },
    { text: '，就' },
    { text: '不会' },
    { text: '砍' },
    { text: '我们的头了！' }
  ];
  const analysisTranscriptText = analysisTranscriptTokens
    .map((token) => token.text)
    .join('');
  const analysisTranscriptChars = Array.from(analysisTranscriptText);
  const voiceProfiles = {
    haozi: {
      id: 'haozi',
      nameText: '说话者：刘豪（街头绰号：耗子，豪哥）',
      primaryText: '说话者：刘豪',
      source: '音频来源：BB11层',
      photo: 'assets/BB1104_photo.jpg',
      photoName: 'BB1104_photo',
      gender: '性别：男',
      age: '年龄：22',
      address: '住所：BB1104',
      job: '职业：自由职业',
      summary: '2068年加入棍斧帮，代号“耗子”。2069年因寻衅滋事罪拘留2个月。2070年开始负责BB楼区域保护费收取及租金债务追讨的工作，被下属称为“豪哥”。（<span class="voice-book-link">彩色书</span>）',
      startAtSearch: false
    },
    maozi: {
      id: 'maozi',
      nameText: '毛壮（街头绰号：毛仔）',
      primaryText: '毛壮',
      source: '',
      photo: 'assets/BB1001_photo.jpg',
      photoName: 'BB1001_photo',
      gender: '性别：男',
      age: '年龄：18',
      address: '住所：BB1001',
      job: '职业：自媒体',
      summary: '2066年起，自媒体主要发布说唱视频，粉丝较少。（<span class="voice-book-link">颤音</span>）2070年加入棍斧帮，称同进行BB楼区域保护费收取及租金债务追讨工作的刘豪为“豪哥”。（<span class="voice-book-link">彩色书</span>）',
      startAtSearch: true
    },
    laotai: {
      id: 'laotai',
      nameText: '李子欣（已故）',
      primaryText: '李子欣',
      source: '',
      photo: 'assets/BB905_memorial.png',
      photoName: '',
      memorialPhoto: true,
      gender: '性别：女',
      age: '年龄：69（2071）',
      address: '住所：BB905',
      job: '职业：护士、家庭主妇',
      summary: '2062年与丈夫王子涵迁入绮光城西部建设区。2068年迁入西平区公建BB楼。2071年3月确诊AML。4月11日病亡。（<span class="voice-book-link">好友圈</span>）',
      startAtSearch: true
    },
    wangzihan: {
      id: 'wangzihan',
      nameText: '王子涵',
      primaryText: '王子涵',
      source: '',
      photo: 'assets/BB905_photo.jpg',
      photoName: 'BB905_photo',
      gender: '性别：男',
      age: '年龄：70',
      address: '住所：BB905',
      job: '职业：退休建筑师',
      summary: '2062年与妻子李子欣迁入绮光城西部建设区，担任规划局结构设计师。（<span class="voice-book-link">好友圈</span>、<span class="voice-book-link">规划局官网</span>）2065年被辞退。（<span class="voice-book-link">规划局官网</span>）2068年迁入西平区公建BB楼。（<span class="voice-book-link">好友圈</span>）',
      startAtSearch: true
    },
    boss: {
      id: 'boss',
      nameText: '棍斧帮老大',
      primaryText: '棍斧帮老大',
      source: '',
      photo: '',
      photoName: '',
      emptyPhoto: true,
      infoFallback: '超出监控范围',
      gender: '',
      age: '',
      address: '',
      job: '',
      summary: '网络信息不足，无法交叉验证。（可参考：<span class="voice-book-link">彩色书</span>、<span class="voice-book-link">央网</span>）',
      startAtSearch: true
    }
  };
  let activeVoiceProfile = voiceProfiles.haozi;
  let activeVoiceTraceChars = Array.from(activeVoiceProfile.nameText);
  let activeVoicePrimaryLength = Array.from(activeVoiceProfile.primaryText).length;
  const completedVoiceProfiles = new Set();
  const voiceAnalysisProgress = {
    running: false,
    complete: false,
    timers: [],
    typeTimer: null,
    dotTimer: null
  };
  const corridorRitualClock = {
    started: false,
    startedAt: 0,
    pausedAt: null,
    pausedMs: 0
  };
  let activeNoviceGuidance = null;

  function startCorridorRitual(startElapsedMs = 0) {
    if (corridorRitualClock.started || !analysisProgress.completedOnce) {
      return false;
    }
    corridorRitualClock.started = true;
    corridorRitualClock.startedAt = performance.now() - startElapsedMs;
    corridorRitualClock.pausedAt = null;
    corridorRitualClock.pausedMs = 0;
    window.dispatchEvent(new CustomEvent('game:corridor-ritual-start'));
    return true;
  }

  function pauseCorridorRitual() {
    if (!corridorRitualClock.started || corridorRitualClock.pausedAt !== null) {
      return;
    }
    corridorRitualClock.pausedAt = performance.now();
    window.dispatchEvent(new CustomEvent('game:corridor-ritual-pause'));
  }

  function resumeCorridorRitual() {
    if (!corridorRitualClock.started || corridorRitualClock.pausedAt === null) {
      return;
    }
    corridorRitualClock.pausedMs += performance.now() - corridorRitualClock.pausedAt;
    corridorRitualClock.pausedAt = null;
    window.dispatchEvent(new CustomEvent('game:corridor-ritual-resume'));
  }

  function corridorRitualSeconds() {
    if (!corridorRitualClock.started) return 0;
    const now = corridorRitualClock.pausedAt === null
      ? performance.now()
      : corridorRitualClock.pausedAt;
    return Math.max(
      0,
      (now - corridorRitualClock.startedAt - corridorRitualClock.pausedMs) / 1000
    );
  }

  function showNoviceGuidance() {
    if (activeNoviceGuidance) return activeNoviceGuidance;
    const box = document.getElementById('noviceGuidance');
    const text = document.getElementById('noviceGuidanceText');
    if (!box || !text) return Promise.resolve();
    const ownsPause = corridorRitualClock.pausedAt === null;
    if (ownsPause) pauseCorridorRitual();
    if (stage) stage.classList.add('is-novice-guidance');
    const lines = [
      [
        { text: '（混混的地点，大概是他们常在的地方，' },
        { text: '电脑', className: 'novice-blue' },
        { text: '上可能有线索。）' }
      ],
      [
        { text: '（回忆一下老爷爷的' },
        { text: '话', className: 'novice-blue' },
        { text: '和' },
        { text: '行动', className: 'novice-blue' },
        { text: '可能也有帮助。）' }
      ]
    ];
    let lineIndex = 0;
    let charCount = 0;
    let timer = null;
    const totalChars = (line) => line.reduce(
      (sum, segment) => sum + Array.from(segment.text).length,
      0
    );
    const renderLine = (line, count) => {
      text.textContent = '';
      let remaining = count;
      line.forEach((segment) => {
        if (remaining <= 0) return;
        const chars = Array.from(segment.text);
        const visible = chars.slice(0, remaining).join('');
        if (!visible) return;
        const span = document.createElement('span');
        if (segment.className) span.className = segment.className;
        span.textContent = visible;
        text.appendChild(span);
        remaining -= chars.length;
      });
    };
    activeNoviceGuidance = new Promise((resolve) => {
      const finishTyping = () => {
        if (!timer) return;
        clearInterval(timer);
        timer = null;
        renderLine(lines[lineIndex], totalChars(lines[lineIndex]));
      };
      const cleanup = () => {
        if (timer) clearInterval(timer);
        timer = null;
        box.hidden = true;
        box.removeEventListener('click', advance);
        window.removeEventListener('keydown', onKey);
        if (stage) stage.classList.remove('is-novice-guidance');
        if (ownsPause) resumeCorridorRitual();
        activeNoviceGuidance = null;
        window.dispatchEvent(new CustomEvent('game:novice-guidance-close'));
        resolve();
      };
      const advance = (event) => {
        if (event) {
          event.preventDefault();
          event.stopPropagation();
        }
        if (timer) {
          finishTyping();
          return;
        }
        if (lineIndex < lines.length - 1) {
          lineIndex += 1;
          showLine();
        } else {
          cleanup();
        }
      };
      const onKey = (event) => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        advance(event);
      };
      const showLine = () => {
        if (timer) clearInterval(timer);
        charCount = 0;
        renderLine(lines[lineIndex], 0);
        timer = setInterval(() => {
          charCount += 1;
          renderLine(lines[lineIndex], charCount);
          if (charCount >= totalChars(lines[lineIndex])) finishTyping();
        }, 38);
      };
      box.hidden = false;
      box.addEventListener('click', advance);
      window.addEventListener('keydown', onKey);
      showLine();
    });
    window.dispatchEvent(new CustomEvent('game:novice-guidance-open'));
    return activeNoviceGuidance;
  }

  function pointInPolygon(p, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i];
      const b = poly[j];
      if (((a.y > p.y) !== (b.y > p.y)) &&
          (p.x < (b.x - a.x) * (p.y - a.y) / ((b.y - a.y) || 1e-9) + a.x)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function characterDisplayName(id) {
    if (id === 'bb1104' && !characterKnowledge.analyzedProfiles.has('haozi')) {
      return '混混';
    }
    if (id === 'bb1001' && !characterKnowledge.analyzedProfiles.has('maozi')) {
      return '混混';
    }
    const names = CFG.characterNames || {};
    return (names.overrides && names.overrides[id]) ||
      (names.defaults && names.defaults[id]) ||
      id;
  }

  function refreshCharacterNameLabels(root = document) {
    root.querySelectorAll('[data-character-id]').forEach((element) => {
      element.textContent = characterDisplayName(element.dataset.characterId);
    });
  }
  window.SamaritanNames = {
    isAnalyzed(profileId) {
      return characterKnowledge.analyzedProfiles.has(profileId);
    },
    get(characterId) {
      return characterDisplayName(characterId);
    },
    markAnalyzed(profileId) {
      if (characterKnowledge.analyzedProfiles.has(profileId)) return false;
      characterKnowledge.analyzedProfiles.add(profileId);
      refreshCharacterNameLabels();
      window.dispatchEvent(new CustomEvent('game:character-name-update', {
        detail: { profile: profileId }
      }));
      return true;
    }
  };

  function fitNameTagToSprite(
    nameElement,
    spriteElement,
    ratio = .11,
    referenceHeight = 0
  ) {
    if (!nameElement || !spriteElement) return;
    const height = referenceHeight || spriteElement.offsetHeight;
    if (!height) return;
    nameElement.style.fontSize = (height * ratio).toFixed(2) + 'px';
  }

  function spriteSpanPercent(spriteElement, axis = 'height') {
    if (!spriteElement || !stage) return 0;
    const spriteSize = axis === 'width'
      ? spriteElement.offsetWidth
      : spriteElement.offsetHeight;
    const stageSize = axis === 'width'
      ? stage.offsetWidth
      : stage.offsetHeight;
    return stageSize ? spriteSize / stageSize * 100 : 0;
  }

  function positionNameAtSpriteCenter(
    nameElement,
    spriteElement,
    nameRaiseRatio = 0,
    extraDropRatio = 0,
    referenceSpriteHeightPercent = 0
  ) {
    if (!nameElement || !spriteElement) return;
    const parent = spriteElement.offsetParent || spriteElement.parentElement;
    if (!parent) return;
    const centerX = spriteElement.offsetLeft / parent.offsetWidth * 100;
    const centerY = spriteElement.offsetTop / parent.offsetHeight * 100;
    const spriteHeight = spriteSpanPercent(spriteElement);
    if (isFinite(centerX)) nameElement.style.left = centerX + '%';
    if (isFinite(centerY)) {
      nameElement.style.top = (
        centerY - spriteHeight *
          (.48 - nameRaiseRatio + extraDropRatio)
      ) + '%';
    }
    const referenceHeight = referenceSpriteHeightPercent && stage
      ? stage.offsetHeight * referenceSpriteHeightPercent / 100
      : 0;
    fitNameTagToSprite(
      nameElement,
      spriteElement,
      .11,
      referenceHeight
    );
  }

  function oldManInvestigationData(visitedCorridor) {
    const elder = (CFG.roomInteractions || []).find(
      (interaction) => interaction.id === 'elder'
    ) || {};
    let info = '上了年纪的男性。腿脚不好。一般般友善。';
    if (roomProgress.seenPortrait) {
      info += '可能有个去世不久的老伴。';
    }
    return {
      characterId: 'bb905',
      name: visitedCorridor ? '905老头' : '老头',
      big: elder.big || 'assets/BB905_big.png',
      info
    };
  }

  const corridorNpcInvestigationProfiles = {
    K: {
      big: 'assets/K_big.png',
      info: '女性乞丐，有股酒的味道，以乞丐的标准看还算干净'
    },
    bb1001: { profileId: 'maozi', big: 'assets/BB1001_big.png' },
    bb1104: { profileId: 'haozi', big: 'assets/BB1104_big.png' },
    ironhead: {
      big: 'assets/balley_ironhead_big.png',
      info: '看上去十分凶悍的强壮男性，带着枪，恐怕是黑帮分子'
    }
  };

  function corridorNpcInvestigationData(characterId) {
    const entry = corridorNpcInvestigationProfiles[characterId];
    const name = characterDisplayName(characterId);
    if (!entry) {
      return {
        characterId,
        name,
        big: 'assets/BB905_big.png',
        info: '年轻的男性混混，看起来很不友善。'
      };
    }
    if (entry.info) {
      return {
        characterId,
        name,
        big: entry.big,
        info: entry.info
      };
    }
    if (!characterKnowledge.analyzedProfiles.has(entry.profileId)) {
      return {
        characterId,
        name,
        big: entry.big,
        info: '年轻的男性混混，看起来很不友善。'
      };
    }
    const profile = voiceProfiles[entry.profileId] || {};
    const basicInfo = [
      profile.gender,
      profile.age,
      profile.address,
      profile.job
    ].filter(Boolean).join('　');
    const summary = String(profile.summary || '')
      .replace(/（[^（）]*）/g, '')
      .replace(/\([^()]*\)/g, '')
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      characterId,
      name,
      big: entry.big,
      info: [basicInfo, summary].filter(Boolean).join('\n')
    };
  }

  let hqFlickerTimer = null;

  function startHqFlicker(scene) {
    if (!scene || hqFlickerTimer) return;
    scene.classList.remove('is-off');
    const pulse = () => {
      scene.classList.add('is-off');
      setTimeout(() => {
        scene.classList.remove('is-off');
        setTimeout(() => {
          scene.classList.add('is-off');
          setTimeout(() => {
            scene.classList.remove('is-off');
          }, 110);
        }, 100);
      }, 110);
    };
    hqFlickerTimer = setInterval(pulse, 5000);
  }

  function enterHqBase() {
    const hqScene = document.getElementById('hqScene');
    const hq2Scene = document.getElementById('hq2Scene');
    const desktopScene = document.getElementById('desktopScene');
    const phoneScene = document.getElementById('phoneScene');
    const corridorScene = document.getElementById('corridorScene');
    const roomScene = document.getElementById('roomScene');
    if (!hqScene) return;
    if (hq2Scene) hq2Scene.hidden = true;
    if (desktopScene) desktopScene.hidden = true;
    if (phoneScene) phoneScene.hidden = true;
    if (corridorScene) corridorScene.hidden = true;
    if (roomScene) roomScene.hidden = true;
    const corridorPerson = document.getElementById('corridorPerson');
    if (corridorPerson) corridorPerson.hidden = true;
    hqScene.hidden = false;
    syncHqKey();
    startHqFlicker(hqScene);
  }

  function enterHq2Base() {
    const hq2Scene = document.getElementById('hq2Scene');
    if (!hq2Scene) return;
    const hqScene = document.getElementById('hqScene');
    const desktopScene = document.getElementById('desktopScene');
    const phoneScene = document.getElementById('phoneScene');
    const corridorScene = document.getElementById('corridorScene');
    const roomScene = document.getElementById('roomScene');
    if (hqScene) hqScene.hidden = true;
    if (desktopScene) desktopScene.hidden = true;
    if (phoneScene) phoneScene.hidden = true;
    if (corridorScene) corridorScene.hidden = true;
    if (roomScene) roomScene.hidden = true;
    const corridorPerson = document.getElementById('corridorPerson');
    if (corridorPerson) corridorPerson.hidden = true;
    hq2Scene.hidden = false;
    syncPhoneState();
  }

  function showHq2() {
    const hqScene = document.getElementById('hqScene');
    const hq2Scene = document.getElementById('hq2Scene');
    const desktopScene = document.getElementById('desktopScene');
    const phoneScene = document.getElementById('phoneScene');
    if (!hqScene || !hq2Scene) return;
    hqScene.hidden = true;
    if (desktopScene) desktopScene.hidden = true;
    if (phoneScene) phoneScene.hidden = true;
    hq2Scene.hidden = false;
    syncPhoneState();
    window.dispatchEvent(new CustomEvent('game:hq-room-change', {
      detail: { from: '901', to: '901-inner' }
    }));
  }

  function showHq1() {
    const hqScene = document.getElementById('hqScene');
    const hq2Scene = document.getElementById('hq2Scene');
    const desktopScene = document.getElementById('desktopScene');
    const phoneScene = document.getElementById('phoneScene');
    if (!hqScene || !hq2Scene || hq2Scene.hidden) return;
    hq2Scene.hidden = true;
    if (desktopScene) desktopScene.hidden = true;
    if (phoneScene) phoneScene.hidden = true;
    hqScene.hidden = false;
    syncHqKey();
    window.dispatchEvent(new CustomEvent('game:hq-room-change', {
      detail: { from: '901-inner', to: '901' }
    }));
  }

  function applyDesktopLayout() {
    const scene = document.getElementById('desktopScene');
    const layout = CFG.desktopUI;
    if (!scene || !layout || !layout.apps || !layout.task || !layout.exit) return;
    scene.style.setProperty('--desktop-apps-left', layout.apps.left + '%');
    scene.style.setProperty('--desktop-apps-top', layout.apps.top + '%');
    scene.style.setProperty('--desktop-app-width', layout.apps.width + '%');
    scene.style.setProperty('--desktop-apps-gap', layout.apps.gap);
    scene.style.setProperty('--desktop-task-left', layout.task.left + '%');
    scene.style.setProperty('--desktop-task-top', layout.task.top + '%');
    scene.style.setProperty('--desktop-task-width', layout.task.width + '%');
    scene.style.setProperty('--desktop-task-height', layout.task.height + '%');
    scene.style.setProperty('--desktop-task-padding', layout.task.padding);
    scene.style.setProperty('--desktop-task-title-size', layout.task.titleSize);
    scene.style.setProperty('--desktop-task-text-size', layout.task.textSize);
    scene.style.setProperty('--desktop-exit-right', layout.exit.right + '%');
    scene.style.setProperty('--desktop-exit-bottom', layout.exit.bottom + '%');
    scene.style.setProperty('--desktop-exit-font-size', layout.exit.fontSize);
  }

  function showDesktop() {
    const hq2Scene = document.getElementById('hq2Scene');
    const desktopScene = document.getElementById('desktopScene');
    const phoneScene = document.getElementById('phoneScene');
    const desktopTask = document.getElementById('desktopAcceptedTask');
    if (!hq2Scene || !desktopScene || hq2Scene.hidden) return;
    if (phoneScene) phoneScene.hidden = true;
    hq2Scene.hidden = true;
    desktopScene.hidden = false;
    if (desktopTask && phoneProgress.accepted) desktopTask.hidden = false;
    window.dispatchEvent(new CustomEvent('game:desktop-open', {
      detail: { from: 'hq2' }
    }));
  }

  function openComputerWithIntro() {
    const lines = [];
    if (phoneProgress.accepted && !storyProgress.postTaskComputerIntroSeen) {
      storyProgress.postTaskComputerIntroSeen = true;
      lines.push('（电脑……说的是这个吧）');
    }
    if (!storyProgress.computerIntroSeen) {
      storyProgress.computerIntroSeen = true;
      lines.push(
        '（我一走近，就开机了？）',
        '（感觉在被它注视）'
      );
    }
    if (!lines.length) {
      showDesktop();
      return;
    }
    showHqInteractionDialogue(lines, () => showDesktop(), {
      sceneId: 'hq2Scene',
      boxId: 'hq2Dialogue',
      textId: 'hq2DialogueText'
    });
  }

  function openPhoneWithIntro() {
    if (storyProgress.phoneIntroSeen) {
      showPhone();
      showPhoneSceneIntro();
      return;
    }
    storyProgress.phoneIntroSeen = true;
    showHqInteractionDialogue([
      '（这是……手机！）',
      '（谁的手机？）',
      '（有消息？）'
    ], () => {
      showPhone();
      showPhoneSceneIntro();
    }, {
      sceneId: 'hq2Scene',
      boxId: 'hq2Dialogue',
      textId: 'hq2DialogueText'
    });
  }

  function showPhoneSceneIntro() {
    if (storyProgress.phoneSceneIntroSeen) return;
    storyProgress.phoneSceneIntroSeen = true;
    showHqInteractionDialogue([
      '（这是什么？）',
      '（BB905不就是刚才的老头家吗？）',
      '（这是在说……他涉及了什么高危的事件吗？）'
    ], null, {
      sceneId: 'phoneScene',
      boxId: 'phoneDialogue',
      textId: 'phoneDialogueText'
    });
  }

  function hideDesktop() {
    const hq2Scene = document.getElementById('hq2Scene');
    const desktopScene = document.getElementById('desktopScene');
    if (!hq2Scene || !desktopScene || desktopScene.hidden) return;
    desktopScene.hidden = true;
    hq2Scene.hidden = false;
    syncPhoneState();
    window.dispatchEvent(new CustomEvent('game:desktop-close', {
      detail: { to: 'hq2' }
    }));
  }

  function buildAnalysisSpectrum() {
    const container = document.getElementById('analysisSpectrogramBars');
    if (!container || container.children.length) return;
    for (let index = 0; index < 44; index += 1) {
      const bar = document.createElement('i');
      bar.style.setProperty('--bar-height', (24 + (index * 37) % 70) + '%');
      bar.style.setProperty('--bar-speed', (0.52 + (index * 13) % 54 / 100) + 's');
      bar.style.setProperty('--bar-delay', '-' + ((index * 17) % 67 / 100) + 's');
      container.appendChild(bar);
    }
  }

  function clearAnalysisTimers() {
    analysisProgress.timers.forEach((timer) => clearTimeout(timer));
    analysisProgress.timers = [];
    if (analysisProgress.typeTimer) {
      clearInterval(analysisProgress.typeTimer);
      analysisProgress.typeTimer = null;
    }
    if (analysisProgress.dotTimer) {
      clearInterval(analysisProgress.dotTimer);
      analysisProgress.dotTimer = null;
    }
  }

  function setAnalysisPipeline(activeIndex, allComplete = false) {
    document.querySelectorAll('.analysis-pipeline-step').forEach((step, index) => {
      step.classList.toggle('is-active', !allComplete && index === activeIndex);
      step.classList.toggle('is-complete', allComplete || index < activeIndex);
    });
  }

  function renderAnalysisTranscript(count, showLinks) {
    const transcript = document.getElementById('analysisTranscript');
    if (!transcript) return;
    if (!showLinks) {
      transcript.textContent = analysisTranscriptChars.slice(0, count).join('');
      return;
    }
    transcript.textContent = '';
    let linkIndex = 1;
    analysisTranscriptTokens.slice(0, count).forEach((token) => {
      const span = document.createElement('span');
      span.textContent = token.text;
      if (showLinks && token.link) {
        span.classList.add('analysis-link');
        if (token.profile) span.dataset.profile = token.profile;
        span.style.setProperty('--link-delay', (linkIndex * 0.12) + 's');
        linkIndex += 1;
      }
      transcript.appendChild(span);
    });
  }

  function showAnalysisEmpty() {
    const desktopScene = document.getElementById('desktopScene');
    const analysisScene = document.getElementById('analysisScene');
    const empty = document.getElementById('analysisEmpty');
    const player = document.getElementById('analysisPlayer');
    const voice = document.getElementById('voiceAnalysis');
    const systemStatus = document.getElementById('analysisSystemStatus');
    const signalState = document.getElementById('analysisSignalState');
    const transcript = document.getElementById('analysisTranscript');
    if (!desktopScene || !analysisScene || desktopScene.hidden) return;
    clearAnalysisTimers();
    analysisProgress.running = false;
    analysisScene.classList.remove('is-moved', 'is-frozen', 'is-finished');
    if (empty) empty.hidden = false;
    if (player) player.hidden = true;
    if (voice) voice.hidden = true;
    if (systemStatus) systemStatus.textContent = 'STANDBY';
    if (signalState) signalState.textContent = 'IDLE';
    if (transcript) transcript.classList.remove('is-typing');
    setAnalysisPipeline(-1);
    desktopScene.hidden = true;
    analysisScene.hidden = false;
    window.dispatchEvent(new CustomEvent('game:analysis-open', {
      detail: { state: 'empty' }
    }));
  }

  function completeAnalysisPlayback(showStory = true) {
    const scene = document.getElementById('analysisScene');
    const copy = document.getElementById('analysisCopy');
    const audioLabel = document.getElementById('analysisAudioLabel');
    const dots = document.getElementById('analysisConvertingDots');
    const convertingLabel = document.getElementById('analysisConvertingLabel');
    const systemStatus = document.getElementById('analysisSystemStatus');
    const signalState = document.getElementById('analysisSignalState');
    const transcript = document.getElementById('analysisTranscript');
    const wasComplete = analysisProgress.complete;
    clearAnalysisTimers();
    analysisProgress.running = false;
    analysisProgress.complete = true;
    if (showStory || wasComplete) {
      analysisProgress.completedOnce = true;
    }
    if (scene) scene.classList.add('is-moved', 'is-frozen', 'is-finished');
    if (copy) copy.hidden = false;
    if (audioLabel) audioLabel.hidden = false;
    if (audioLabel) {
      audioLabel.classList.add('analysis-link');
      audioLabel.style.setProperty('--link-delay', '0s');
    }
    if (convertingLabel) convertingLabel.textContent = '转换完成：';
    if (dots) {
      dots.textContent = '';
      dots.hidden = true;
    }
    if (systemStatus) systemStatus.textContent = 'COMPLETE';
    if (signalState) signalState.textContent = 'LOCKED';
    if (transcript) transcript.classList.remove('is-typing');
    setAnalysisPipeline(-1, true);
    renderAnalysisTranscript(analysisTranscriptChars.length, true);
    if (showStory) maybeShowAnalysisResultDialogue();
  }

  function maybeShowAnalysisResultDialogue() {
    if (analysisStoryProgress.seen || analysisStoryProgress.active) return;
    if (!analysisProgress.complete) return;
    const scene = document.getElementById('analysisScene');
    const voice = document.getElementById('voiceAnalysis');
    if (!scene || scene.hidden || (voice && !voice.hidden)) return;
    showAnalysisResultDialogue();
  }

  function showAnalysisResultDialogue() {
    const scene = document.getElementById('analysisScene');
    const box = document.getElementById('analysisStoryDialogue');
    const text = document.getElementById('analysisStoryText');
    if (!scene || !box || !text || !box.hidden) return;
    analysisStoryProgress.seen = true;
    analysisStoryProgress.active = true;
    scene.classList.add('is-dialogue');
    box.hidden = false;
    text.textContent = '';

    const lines = [
      [{ text: '（杀……杀人！这听起来可不太妙！）' }],
      [
        { text: '（我得去' },
        { text: '提醒对门的那个老爷爷', warning: true },
        { text: '！）' }
      ]
    ];
    let lineIndex = 0;
    let charCount = 0;
    let timer = null;

    const totalChars = (line) => line.reduce(
      (sum, segment) => sum + Array.from(segment.text).length,
      0
    );

    const renderLine = (line, count) => {
      text.textContent = '';
      let remaining = count;
      line.forEach((segment) => {
        if (remaining <= 0) return;
        const chars = Array.from(segment.text);
        const visible = chars.slice(0, remaining).join('');
        if (!visible) return;
        if (segment.warning) {
          const span = document.createElement('span');
          span.className = 'analysis-warning';
          span.textContent = visible;
          text.appendChild(span);
        } else {
          text.appendChild(document.createTextNode(visible));
        }
        remaining -= chars.length;
      });
    };

    const finishTyping = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
      renderLine(lines[lineIndex], totalChars(lines[lineIndex]));
    };

    const showLine = () => {
      if (timer) clearInterval(timer);
      charCount = 0;
      renderLine(lines[lineIndex], 0);
      timer = setInterval(() => {
        charCount += 1;
        renderLine(lines[lineIndex], charCount);
        if (charCount >= totalChars(lines[lineIndex])) finishTyping();
      }, 38);
    };

    const cleanup = () => {
      if (timer) clearInterval(timer);
      timer = null;
      box.hidden = true;
      scene.classList.remove('is-dialogue');
      analysisStoryProgress.active = false;
      analysisStoryProgress.finished = true;
      box.removeEventListener('click', advance);
      window.removeEventListener('keydown', onKey);
    };

    const advance = (event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      if (timer) {
        finishTyping();
        return;
      }
      if (lineIndex < lines.length - 1) {
        lineIndex += 1;
        showLine();
      } else {
        cleanup();
      }
    };

    const onKey = (event) => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      advance(event);
    };

    box.addEventListener('click', advance);
    window.addEventListener('keydown', onKey);
    showLine();
  }

  function startAnalysisPlayback() {
    const scene = document.getElementById('analysisScene');
    const empty = document.getElementById('analysisEmpty');
    const player = document.getElementById('analysisPlayer');
    const copy = document.getElementById('analysisCopy');
    const audioLabel = document.getElementById('analysisAudioLabel');
    const transcript = document.getElementById('analysisTranscript');
    const dots = document.getElementById('analysisConvertingDots');
    const convertingLabel = document.getElementById('analysisConvertingLabel');
    const systemStatus = document.getElementById('analysisSystemStatus');
    const signalState = document.getElementById('analysisSignalState');
    if (!scene || !player) return;
    clearAnalysisTimers();
    analysisProgress.running = true;
    analysisProgress.complete = false;
    scene.classList.remove('is-moved', 'is-frozen', 'is-finished');
    if (empty) empty.hidden = true;
    player.hidden = false;
    if (copy) copy.hidden = true;
    if (audioLabel) audioLabel.hidden = true;
    if (audioLabel) {
      audioLabel.classList.remove('analysis-link');
      audioLabel.style.removeProperty('--link-delay');
    }
    if (transcript) transcript.textContent = '';
    if (transcript) transcript.classList.remove('is-typing');
    if (convertingLabel) convertingLabel.textContent = '转换中';
    if (dots) {
      dots.textContent = '.';
      dots.hidden = false;
    }
    if (systemStatus) systemStatus.textContent = 'PROCESSING';
    if (signalState) signalState.textContent = 'LIVE';
    setAnalysisPipeline(0);

    analysisProgress.timers.push(setTimeout(() => {
      scene.classList.add('is-moved');
      setAnalysisPipeline(1);
    }, 1000));

    analysisProgress.timers.push(setTimeout(() => {
      setAnalysisPipeline(2);
      if (copy) copy.hidden = false;
      let dotCount = 1;
      if (dots) dots.textContent = '.';
      analysisProgress.dotTimer = setInterval(() => {
        dotCount = dotCount % 3 + 1;
        if (dots) dots.textContent = '.'.repeat(dotCount);
      }, 260);

      let charCount = 1;
      if (transcript) transcript.classList.add('is-typing');
      renderAnalysisTranscript(charCount, false);
      analysisProgress.typeTimer = setInterval(() => {
        if (charCount >= analysisTranscriptChars.length) return;
        charCount += 1;
        renderAnalysisTranscript(charCount, false);
      }, 58);

      analysisProgress.timers.push(setTimeout(() => {
        scene.classList.add('is-frozen');
        if (systemStatus) systemStatus.textContent = 'FROZEN';
        if (signalState) signalState.textContent = 'LOCKED';
        setAnalysisPipeline(3);
      }, 3000));
      analysisProgress.timers.push(setTimeout(completeAnalysisPlayback, 4000));
    }, 2000));
  }

  function showAnalysisTask() {
    const desktopScene = document.getElementById('desktopScene');
    const analysisScene = document.getElementById('analysisScene');
    const empty = document.getElementById('analysisEmpty');
    const player = document.getElementById('analysisPlayer');
    const voice = document.getElementById('voiceAnalysis');
    if (!desktopScene || !analysisScene || desktopScene.hidden) return;
    analysisProgress.started = true;
    const taskGuide = document.getElementById('desktopTaskGuide');
    if (taskGuide) taskGuide.hidden = true;
    if (empty) empty.hidden = true;
    if (player) player.hidden = false;
    if (voice) voice.hidden = true;
    desktopScene.hidden = true;
    analysisScene.hidden = false;
    if (analysisProgress.complete) {
      completeAnalysisPlayback(false);
      maybeShowAnalysisResultDialogue();
    } else {
      startAnalysisPlayback();
    }
    window.dispatchEvent(new CustomEvent('game:analysis-open', {
      detail: { state: 'playing' }
    }));
  }

  function clearVoiceAnalysisTimers() {
    voiceAnalysisProgress.timers.forEach((timer) => clearTimeout(timer));
    voiceAnalysisProgress.timers = [];
    if (voiceAnalysisProgress.typeTimer) {
      clearInterval(voiceAnalysisProgress.typeTimer);
      voiceAnalysisProgress.typeTimer = null;
    }
    if (voiceAnalysisProgress.dotTimer) {
      clearInterval(voiceAnalysisProgress.dotTimer);
      voiceAnalysisProgress.dotTimer = null;
    }
  }

  function renderVoiceSpeaker(count) {
    const primary = document.getElementById('voiceSpeakerPrimary');
    const detail = document.getElementById('voiceSpeakerDetail');
    if (!primary || !detail) return;
    const visibleChars = Array.from(
      activeVoiceTraceChars.slice(0, count).join('')
    );
    primary.textContent = visibleChars
      .slice(0, activeVoicePrimaryLength)
      .join('');
    detail.textContent = visibleChars
      .slice(activeVoicePrimaryLength)
      .join('');
  }

  function configureVoiceProfile(profileId) {
    const profile = voiceProfiles[profileId];
    if (!profile) return false;
    activeVoiceProfile = profile;
    activeVoiceTraceChars = Array.from(profile.nameText);
    activeVoicePrimaryLength = Array.from(profile.primaryText).length;
    const voice = document.getElementById('voiceAnalysis');
    const player = document.getElementById('analysisPlayer');
    const empty = document.getElementById('analysisEmpty');
    const source = document.getElementById('voiceSource');
    const photo = document.getElementById('voicePhotoImage');
    const photoCard = document.getElementById('voicePhotoCard');
    const photoEmpty = document.getElementById('voicePhotoEmpty');
    const photoName = document.getElementById('voicePhotoName');
    const infoGrid = document.querySelector('.voice-info-grid');
    const infoFallback = document.getElementById('voiceInfoFallback');
    const infoValues = {
      voiceInfoGender: profile.gender,
      voiceInfoAge: profile.age,
      voiceInfoAddress: profile.address,
      voiceInfoJob: profile.job
    };
    if (voice) {
      voice.hidden = false;
      voice.classList.remove('is-speaker-final');
    }
    if (player) player.hidden = true;
    if (empty) empty.hidden = true;
    if (source) {
      source.textContent = profile.source;
      source.hidden = true;
    }
    if (photo) {
      photo.src = profile.photo || '';
      photo.hidden = !profile.photo;
    }
    if (photoCard) {
      photoCard.classList.toggle('is-memorial', profile.memorialPhoto === true);
      photoCard.classList.toggle('is-empty', profile.emptyPhoto === true);
    }
    if (photoEmpty) photoEmpty.hidden = !profile.emptyPhoto;
    if (photoName) {
      photoName.textContent = profile.photoName;
      photoName.hidden = !profile.photoName;
    }
    Object.entries(infoValues).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    });
    if (infoGrid) infoGrid.hidden = Boolean(profile.infoFallback);
    if (infoFallback) {
      infoFallback.textContent = profile.infoFallback || '';
      infoFallback.hidden = !profile.infoFallback;
    }
    const summary = document.getElementById('voiceSummaryText');
    if (summary) summary.innerHTML = profile.summary;
    return true;
  }

  function finishVoiceNamePresentation() {
    const voice = document.getElementById('voiceAnalysis');
    const status = document.getElementById('voiceStatus');
    clearVoiceAnalysisTimers();
    voiceAnalysisProgress.running = false;
    voiceAnalysisProgress.complete = true;
    completedVoiceProfiles.add(activeVoiceProfile.id);
    if (voice) voice.classList.add('is-speaker-final');
    if (status) status.hidden = true;
    window.SamaritanNames.markAnalyzed(activeVoiceProfile.id);
    const systemStatus = document.getElementById('analysisSystemStatus');
    const signalState = document.getElementById('analysisSignalState');
    if (systemStatus) systemStatus.textContent = 'VOICE MATCH';
    if (signalState) signalState.textContent = 'PROFILE';
  }

  function completeVoiceAnalysis(instant = false) {
    const voice = document.getElementById('voiceAnalysis');
    const statusBox = document.getElementById('voiceStatus');
    const statusLabel = document.getElementById('voiceStatusLabel');
    const dots = document.getElementById('voiceStatusDots');
    const source = document.getElementById('voiceSource');
    const photo = document.getElementById('voicePhotoCard');
    const info = document.getElementById('voiceInfoCard');
    const summary = document.getElementById('voiceSummaryCard');
    const systemStatus = document.getElementById('analysisSystemStatus');
    const signalState = document.getElementById('analysisSignalState');
    clearVoiceAnalysisTimers();
    if (voice) voice.classList.remove('is-speaker-final');
    voiceAnalysisProgress.running = !instant;
    voiceAnalysisProgress.complete = instant;
    if (statusBox) statusBox.hidden = false;
    if (dots) {
      dots.textContent = '';
      dots.hidden = true;
    }
    if (source) source.hidden = !activeVoiceProfile.source;
    if (photo) photo.hidden = false;
    if (info) info.hidden = false;
    if (summary) summary.hidden = false;
    if (systemStatus) systemStatus.textContent = 'VOICE MATCH';
    if (signalState) signalState.textContent = 'PROFILE';
    renderVoiceSpeaker(activeVoiceTraceChars.length);
    if (statusLabel) statusLabel.textContent = '搜索完成';
    if (instant) {
      finishVoiceNamePresentation();
    } else {
      voiceAnalysisProgress.timers.push(setTimeout(
        finishVoiceNamePresentation,
        1000
      ));
    }
  }

  function startVoiceAnalysis() {
    const voice = document.getElementById('voiceAnalysis');
    const player = document.getElementById('analysisPlayer');
    const empty = document.getElementById('analysisEmpty');
    const statusBox = document.getElementById('voiceStatus');
    const status = document.getElementById('voiceStatusLabel');
    const dots = document.getElementById('voiceStatusDots');
    const speakerPrimary = document.getElementById('voiceSpeakerPrimary');
    const speakerDetail = document.getElementById('voiceSpeakerDetail');
    const source = document.getElementById('voiceSource');
    const photo = document.getElementById('voicePhotoCard');
    const info = document.getElementById('voiceInfoCard');
    const summary = document.getElementById('voiceSummaryCard');
    const systemStatus = document.getElementById('analysisSystemStatus');
    const signalState = document.getElementById('analysisSignalState');
    if (!voice) return;
    clearVoiceAnalysisTimers();
    voiceAnalysisProgress.running = true;
    voiceAnalysisProgress.complete = false;
    if (player) player.hidden = true;
    if (empty) empty.hidden = true;
    voice.hidden = false;
    voice.classList.remove('is-speaker-final');
    if (statusBox) statusBox.hidden = false;
    if (status) {
      status.textContent = activeVoiceProfile.startAtSearch
        ? '搜索中'
        : '声纹分析中';
    }
    if (speakerPrimary) speakerPrimary.textContent = '';
    if (speakerDetail) speakerDetail.textContent = '';
    if (source) source.hidden = true;
    if (photo) photo.hidden = true;
    if (info) info.hidden = true;
    if (summary) summary.hidden = true;
    if (systemStatus) systemStatus.textContent = 'VOICE TRACE';
    if (signalState) signalState.textContent = 'SEARCH';

    let dotCount = 1;
    if (dots) dots.textContent = '.';
    voiceAnalysisProgress.dotTimer = setInterval(() => {
      dotCount = dotCount % 3 + 1;
      if (dots) dots.textContent = '.'.repeat(dotCount);
    }, 260);

    const beginProfileDetails = () => {
      if (status) status.textContent = '搜索中';
      if (dots) dots.hidden = false;
      if (source) source.hidden = !activeVoiceProfile.source;
      let charCount = 1;
      renderVoiceSpeaker(charCount);
      const typeDelay = Math.max(
        45,
        Math.floor(2000 / Math.max(1, activeVoiceTraceChars.length - 1))
      );
      voiceAnalysisProgress.typeTimer = setInterval(() => {
        if (charCount >= activeVoiceTraceChars.length) return;
        charCount += 1;
        renderVoiceSpeaker(charCount);
      }, typeDelay);

      voiceAnalysisProgress.timers.push(setTimeout(() => {
        if (photo) photo.hidden = false;
      }, 1000));
      voiceAnalysisProgress.timers.push(setTimeout(() => {
        if (info) info.hidden = false;
        renderVoiceSpeaker(activeVoiceTraceChars.length);
      }, 2000));
      voiceAnalysisProgress.timers.push(setTimeout(
        completeVoiceAnalysis,
        4000
      ));
    };

    if (activeVoiceProfile.startAtSearch) {
      beginProfileDetails();
    } else {
      voiceAnalysisProgress.timers.push(setTimeout(beginProfileDetails, 2000));
    }
  }

  function showVoiceAnalysis(profileId = 'haozi') {
    const analysisScene = document.getElementById('analysisScene');
    const voice = document.getElementById('voiceAnalysis');
    if (!analysisScene || !voice || analysisScene.hidden) return;
    if (!configureVoiceProfile(profileId)) return;
    if (completedVoiceProfiles.has(profileId)) {
      completeVoiceAnalysis(true);
    } else {
      startVoiceAnalysis();
    }
    window.dispatchEvent(new CustomEvent('game:voice-analysis-open', {
      detail: { profile: profileId }
    }));
  }

  function hideAnalysis() {
    const desktopScene = document.getElementById('desktopScene');
    const analysisScene = document.getElementById('analysisScene');
    const voice = document.getElementById('voiceAnalysis');
    const player = document.getElementById('analysisPlayer');
    if (!desktopScene || !analysisScene || analysisScene.hidden) return;
    if (voice && !voice.hidden) {
      if (voiceAnalysisProgress.running) completeVoiceAnalysis(true);
      voice.hidden = true;
      if (player) player.hidden = false;
      const systemStatus = document.getElementById('analysisSystemStatus');
      const signalState = document.getElementById('analysisSignalState');
      if (systemStatus) systemStatus.textContent = 'COMPLETE';
      if (signalState) signalState.textContent = 'LOCKED';
      window.dispatchEvent(new CustomEvent('game:voice-analysis-close', {
        detail: { to: 'analysis' }
      }));
      return;
    }
    if (analysisProgress.running) completeAnalysisPlayback(false);
    if (voiceAnalysisProgress.running) completeVoiceAnalysis(true);
    analysisScene.hidden = true;
    desktopScene.hidden = false;
    window.dispatchEvent(new CustomEvent('game:analysis-close', {
      detail: { to: 'desktop' }
    }));
  }

  function requestDesktopExit() {
    if (storyProgress.computerExitIntroSeen) {
      hideDesktop();
      return;
    }
    storyProgress.computerExitIntroSeen = true;
    hideDesktop();
    showHqInteractionDialogue(['（又自己关机了！）'], null, {
      sceneId: 'hq2Scene',
      boxId: 'hq2Dialogue',
      textId: 'hq2DialogueText'
    });
  }

  function syncPhoneState() {
    const phoneImage = document.querySelector('.hq2-phone');
    const bubble = document.querySelector('.hq2-phone-bubble');
    const option = document.getElementById('phoneIntercept');
    const accept = document.getElementById('phoneAccept');
    const desktopTask = document.getElementById('desktopAcceptedTask');
    const desktopPrompt = document.getElementById('desktopMissionPrompt');
    const taskHint = document.getElementById('phoneTaskHint');
    const taskGuide = document.getElementById('desktopTaskGuide');
    if (phoneImage) {
      phoneImage.src = phoneProgress.accepted
        ? 'assets/phone_off.png'
        : 'assets/phone_on.png';
    }
    if (bubble) bubble.hidden = phoneProgress.accepted;
    if (option) option.hidden = phoneProgress.accepted;
    if (option) {
      option.classList.toggle(
        'is-selected',
        phoneProgress.selected && !phoneProgress.accepted
      );
    }
    if (accept) accept.hidden = true;
    if (taskHint) taskHint.hidden = !phoneProgress.accepted;
    if (desktopTask && !phoneProgress.accepted) desktopTask.hidden = true;
    if (desktopPrompt) desktopPrompt.hidden = phoneProgress.accepted;
    if (taskGuide) {
      taskGuide.hidden = !phoneProgress.accepted || analysisProgress.started;
    }
  }

  function showPhone() {
    const hq2Scene = document.getElementById('hq2Scene');
    const phoneScene = document.getElementById('phoneScene');
    const desktopScene = document.getElementById('desktopScene');
    if (!hq2Scene || !phoneScene || hq2Scene.hidden) return;
    if (desktopScene) desktopScene.hidden = true;
    phoneProgress.selected = false;
    hq2Scene.hidden = true;
    phoneScene.hidden = false;
    syncPhoneState();
    window.dispatchEvent(new CustomEvent('game:phone-open', {
      detail: { from: 'hq2' }
    }));
  }

  function hidePhone() {
    const hq2Scene = document.getElementById('hq2Scene');
    const phoneScene = document.getElementById('phoneScene');
    if (!hq2Scene || !phoneScene || phoneScene.hidden) return;
    phoneProgress.selected = false;
    phoneScene.hidden = true;
    hq2Scene.hidden = false;
    syncPhoneState();
    window.dispatchEvent(new CustomEvent('game:phone-close', {
      detail: { to: 'hq2' }
    }));
  }

  function acceptPhoneTask() {
    if (!phoneProgress.selected || phoneProgress.accepted) return;
    phoneProgress.selected = false;
    phoneProgress.accepted = true;
    syncPhoneState();
    window.dispatchEvent(new CustomEvent('game:phone-task-accepted', {
      detail: { targets: ['BB905', 'BB1001', 'BB1104'] }
    }));
  }

  function syncHqKey() {
    const key = document.querySelector('.hq-key');
    if (key) key.hidden = hqProgress.keyTaken;
    document.querySelectorAll('#hqHitLayer .hq-hit-area[data-id="key"]')
      .forEach((element) => { element.hidden = hqProgress.keyTaken; });
  }

  function leaveHqBase() {
    const hqScene = document.getElementById('hqScene');
    if (!hqScene || hqScene.hidden) return;
    startCorridorRitual();
    hqScene.hidden = true;
    const roomScene = document.getElementById('roomScene');
    if (roomScene) roomScene.hidden = true;
    const corridorScene = document.getElementById('corridorScene');
    if (corridorScene) corridorScene.hidden = false;
    const corridorPerson = document.getElementById('corridorPerson');
    if (corridorPerson) {
      corridorPerson.hidden = false;
      beginCorridorPlayerMovement(corridorPerson);
    }
    window.dispatchEvent(new CustomEvent('corridor:resume', {
      detail: { x: 23.44, y: 40, facing: 'up' }
    }));
  }

  function buildCorridorCollisionDebug() {
    const scene = document.getElementById('corridorScene');
    const boxes = CFG.corridorCollisionBoxes || [];
    if (!scene || !boxes.length) return;
    scene.querySelectorAll('.corridor-collision-debug')
      .forEach((element) => element.remove());
    boxes.forEach((box, index) => {
      const rect = box.rect;
      const element = document.createElement('div');
      element.className = 'corridor-collision-debug';
      element.id = box.id;
      element.dataset.label = (index + 1) + '号';
      if (CFG.corridorCollisionDebugVisible === true) {
        element.classList.add('is-debug');
      }
      element.style.left = rect[0] / 1300 * 100 + '%';
      element.style.top = rect[1] / 720 * 100 + '%';
      element.style.width = (rect[2] - rect[0]) / 1300 * 100 + '%';
      element.style.height = (rect[3] - rect[1]) / 720 * 100 + '%';
      scene.appendChild(element);
    });
  }

  function showHqInteractionDialogue(lines, onEnd, target = {}) {
    const scene = document.getElementById(target.sceneId || 'hqScene');
    const box = document.getElementById(target.boxId || 'hqDialogue');
    const text = document.getElementById(target.textId || 'hqDialogueText');
    if (!scene || !box || !text || !lines || !lines.length || !box.hidden) return;

    let index = 0;
    let timer = null;
    let completeText = '';
    let complete = false;

    scene.classList.add('is-dialogue');
    box.hidden = false;
    text.textContent = '';
    scene.querySelectorAll('.hq-hit-area.is-linked-hover')
      .forEach((element) => element.classList.remove('is-linked-hover'));

    const finishTyping = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
      text.textContent = completeText;
      complete = true;
    };

    const cleanup = (completed = false) => {
      if (timer) clearInterval(timer);
      timer = null;
      box.hidden = true;
      scene.classList.remove('is-dialogue');
      box.removeEventListener('click', advance);
      window.removeEventListener('keydown', onKey);
      if (onEnd) onEnd(completed);
    };

    const advance = (event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      if (timer) {
        finishTyping();
        return;
      }
      if (!complete) return;
      if (index < lines.length - 1) {
        index += 1;
        showLine();
      } else {
        cleanup(true);
      }
    };

    const onKey = (event) => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      advance(event);
    };

    const showLine = () => {
      if (timer) clearInterval(timer);
      timer = null;
      complete = false;
      completeText = String(lines[index] || '');
      text.textContent = '';
      let charIndex = 0;
      const delay = (CFG.dialogue && CFG.dialogue.charDelay) || 38;
      timer = setInterval(() => {
        charIndex += 1;
        text.textContent = completeText.slice(0, charIndex);
        if (charIndex >= completeText.length) finishTyping();
      }, delay);
    };

    box.addEventListener('click', advance);
    window.addEventListener('keydown', onKey);
    showLine();
  }

  function showHqKeyPreview(interaction) {
    const preview = document.getElementById('hqKeyPreview');
    const image = document.getElementById('hqKeyPreviewImage');
    const area = interaction.areas && interaction.areas[0];
    if (!preview || !image || !area) return;
    const width = area[2] - area[0];
    if (width <= 0) return;
    const imageWidth = 70 / width * 100;
    const imageHeight = imageWidth * 1080 / 1920;
    const centerX = (area[0] + area[2]) / 200;
    const centerY = (area[1] + area[3]) / 200;
    image.style.width = imageWidth + '%';
    image.style.left = (50 - centerX * imageWidth) + '%';
    image.style.top = (50 - centerY * imageHeight) + '%';
    preview.hidden = false;
  }

  function collectHqKey() {
    hqProgress.keyTaken = true;
    hqProgress.corridor901Locked = true;
    syncHqKey();
    const door = document.getElementById('corridorGdoor901');
    if (door) {
      door.dataset.locked = 'true';
      door.classList.add('is-locked');
    }
    window.dispatchEvent(new CustomEvent('game:hq-key-taken', {
      detail: { doorId: 'corridorGdoor901' }
    }));
  }

  function buildHqInteractionAreas() {
    const layer = document.getElementById('hqHitLayer');
    const interactions = CFG.hqInteractions || [];
    if (!layer || !interactions.length) return;
    layer.innerHTML = '';
    interactions.forEach((interaction) => {
      (interaction.areas || []).forEach((rect, index) => {
        const element = document.createElement('div');
        element.className = 'hq-hit-area';
        element.dataset.id = interaction.id;
        if (interaction.action) element.dataset.action = interaction.action;
        if (interaction.action) {
          const setLinkedHover = (active) => {
            layer.querySelectorAll('.hq-hit-area').forEach((other) => {
              if (other.dataset.action === interaction.action) {
                other.classList.toggle('is-linked-hover', active);
              }
            });
          };
          element.addEventListener('pointerenter', () => setLinkedHover(true));
          element.addEventListener('pointerleave', () => setLinkedHover(false));
        }
        if (interaction.lines && interaction.lines.length) {
          element.addEventListener('click', (event) => {
            event.stopPropagation();
            const isKey = interaction.id === 'key';
            if (isKey) showHqKeyPreview(interaction);
            showHqInteractionDialogue(interaction.lines, (completed) => {
              const preview = document.getElementById('hqKeyPreview');
              if (preview) preview.hidden = true;
              if (isKey && completed) collectHqKey();
            });
          });
        }
        element.dataset.label =
          interaction.label + (interaction.areas.length > 1 ? ' ' + (index + 1) : '');
        if (CFG.hqInteractionDebugVisible === true) {
          element.classList.add('is-debug');
        }
        if (Number.isFinite(interaction.zIndex)) {
          element.style.zIndex = String(interaction.zIndex);
        }
        element.style.left = rect[0] + '%';
        element.style.top = rect[1] + '%';
        element.style.width = (rect[2] - rect[0]) + '%';
        element.style.height = (rect[3] - rect[1]) + '%';
        layer.appendChild(element);
      });
    });
  }

  function buildHq2InteractionAreas() {
    const layer = document.getElementById('hq2HitLayer');
    const interactions = CFG.hq2Interactions || [];
    if (!layer || !interactions.length) return;
    layer.innerHTML = '';
    interactions.forEach((interaction) => {
      (interaction.areas || []).forEach((rect, index) => {
        const element = document.createElement('div');
        element.className = 'hq-hit-area';
        element.dataset.id = interaction.id;
        element.dataset.label =
          interaction.label + (interaction.areas.length > 1 ? ' ' + (index + 1) : '');
        if (CFG.hq2InteractionDebugVisible === true) {
          element.classList.add('is-debug');
        }
        if (interaction.lines && interaction.lines.length) {
          element.addEventListener('click', (event) => {
            event.stopPropagation();
            showHqInteractionDialogue(interaction.lines, null, {
              sceneId: 'hq2Scene',
              boxId: 'hq2Dialogue',
              textId: 'hq2DialogueText'
            });
          });
        }
        if (interaction.action === 'open-desktop') {
          element.addEventListener('click', (event) => {
            event.stopPropagation();
            openComputerWithIntro();
          });
        }
        if (interaction.action === 'open-phone') {
          element.addEventListener('click', (event) => {
            event.stopPropagation();
            openPhoneWithIntro();
          });
        }
        if (Number.isFinite(interaction.zIndex)) {
          element.style.zIndex = String(interaction.zIndex);
        }
        element.style.left = rect[0] + '%';
        element.style.top = rect[1] + '%';
        element.style.width = (rect[2] - rect[0]) + '%';
        element.style.height = (rect[3] - rect[1]) + '%';
        layer.appendChild(element);
      });
    });
  }

  function initGameCover() {
    const cover = document.getElementById('gameCover');
    const button = document.getElementById('gameStart');
    const roomScene = document.getElementById('roomScene');
    const debugInput = document.getElementById('gameDebugInput');
    const line = document.getElementById('gameCoverLine');
    const elderSpeech = document.getElementById('roomElderSpeech');
    const roomPerson = document.getElementById('roomPerson');
    const roomElder = document.getElementById('roomElder');
    const roomElderName = document.getElementById('roomElderName');
    const roomDialogue = document.getElementById('roomDialogue');
    const roomDialogueName = document.getElementById('roomDialogueName');
    const roomDialogueText = document.getElementById('roomDialogueText');
    let roomPlotStarted = false;
    if (!cover || !button) return;
    if (roomElderName) {
      roomElderName.textContent = characterDisplayName('bb905');
      roomElderName.hidden = false;
      positionNameAtSpriteCenter(roomElderName, roomElder);
    }
    const syncRoomElderName = () => {
      if (roomElderName && roomElder) {
        positionNameAtSpriteCenter(roomElderName, roomElder);
      }
    };
    window.addEventListener('resize', syncRoomElderName);
    buildCorridorCollisionDebug();
    buildHqInteractionAreas();
    buildHq2InteractionAreas();
    applyDesktopLayout();
    buildAnalysisSpectrum();
    syncPhoneState();
    const leaveButton = document.getElementById('hqLeaveButton');
    const nextButton = document.getElementById('hqNextButton');
    const backButton = document.getElementById('hq2BackButton');
    const desktopApps = Array.from(document.querySelectorAll('.desktop-app'));
    if (leaveButton) leaveButton.addEventListener('click', leaveHqBase);
    if (nextButton) nextButton.addEventListener('click', showHq2);
    if (backButton) backButton.addEventListener('click', showHq1);
    desktopApps.forEach((app) => {
      app.addEventListener('click', () => {
        desktopApps.forEach((other) => other.classList.remove('is-selected'));
        app.classList.add('is-selected');
      });
      app.addEventListener('dblclick', (event) => {
        event.preventDefault();
        const task = app.dataset.taskId ? {
          id: app.dataset.taskId,
          risk: app.dataset.taskRisk || '',
          targets: phoneTask.targets.slice()
        } : null;
        window.dispatchEvent(new CustomEvent('game:desktop-app-open', {
          detail: { app: app.dataset.app, task }
        }));
        if (app.dataset.app === 'analyze') {
          if (app.dataset.taskState === 'analyzing') {
            showAnalysisTask();
          } else {
            showAnalysisEmpty();
          }
        }
      });
    });
    const analysisBackButton = document.getElementById('analysisBackButton');
    const analysisAudioLabel = document.getElementById('analysisAudioLabel');
    if (analysisBackButton) {
      analysisBackButton.addEventListener('click', hideAnalysis);
    }
    if (analysisAudioLabel) {
      analysisAudioLabel.addEventListener('click', () => {
        showVoiceAnalysis('haozi');
      });
    }
    const analysisTranscript = document.getElementById('analysisTranscript');
    if (analysisTranscript) {
      analysisTranscript.addEventListener('click', (event) => {
        const link = event.target.closest('.analysis-link[data-profile]');
        if (!link) return;
        showVoiceAnalysis(link.dataset.profile);
      });
    }
    const acceptedTask = document.getElementById('desktopAcceptedTask');
    const analyzeButton = document.getElementById('desktopAnalyzeButton');
    const taskStatus = document.getElementById('desktopTaskStatus');
    if (acceptedTask) {
      acceptedTask.addEventListener('click', () => {
        if (!phoneProgress.accepted || desktopTaskProgress.analyzing) return;
        desktopTaskProgress.selected = true;
        acceptedTask.classList.add('is-selected');
        acceptedTask.setAttribute('aria-selected', 'true');
        if (analyzeButton) analyzeButton.hidden = false;
        window.dispatchEvent(new CustomEvent('game:desktop-task-select', {
          detail: { task: phoneTask }
        }));
      });
    }
    if (analyzeButton) {
      analyzeButton.addEventListener('click', (event) => {
        event.stopPropagation();
        if (!desktopTaskProgress.selected) return;
        desktopTaskProgress.analyzing = true;
        analyzeButton.hidden = true;
        if (taskStatus) taskStatus.hidden = false;
        const analyzeApp = desktopApps.find((app) => app.dataset.app === 'analyze');
        if (analyzeApp) {
          analyzeApp.dataset.taskId = phoneTask.id;
          analyzeApp.dataset.taskRisk = phoneTask.risk;
          analyzeApp.dataset.taskState = 'analyzing';
        }
        window.dispatchEvent(new CustomEvent('game:desktop-task-analyze', {
          detail: {
            app: 'analyze',
            task: phoneTask
          }
        }));
      });
    }
    const phoneOption = document.getElementById('phoneIntercept');
    const phoneAccept = document.getElementById('phoneAccept');
    if (phoneOption) {
      phoneOption.addEventListener('click', () => {
        phoneProgress.selected = true;
        phoneOption.classList.add('is-selected');
        if (phoneAccept) phoneAccept.hidden = false;
      });
    }
    if (phoneAccept) phoneAccept.addEventListener('click', acceptPhoneTask);
    window.addEventListener('keydown', (event) => {
      const desktopScene = document.getElementById('desktopScene');
      const phoneScene = document.getElementById('phoneScene');
      const analysisScene = document.getElementById('analysisScene');
      if (event.key === 'Escape' && analysisScene && !analysisScene.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        hideAnalysis();
        return;
      }
      if (event.key === 'Escape' && phoneScene && !phoneScene.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        hidePhone();
        return;
      }
      if (event.key !== 'Escape' || !desktopScene || desktopScene.hidden) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      requestDesktopExit();
    }, true);
    let started = false;
    const demoStartInComms = false;
    button.addEventListener('click', () => {
      if (started) return;
      started = true;
      button.disabled = true;
      const debugMode = debugInput ? debugInput.value.trim() : '';
      if (debugMode === '1') {
        cover.hidden = true;
        if (roomScene) roomScene.hidden = false;
        if (elderSpeech) elderSpeech.hidden = true;
        if (roomDialogue) roomDialogue.hidden = true;
        const paper = document.getElementById('roomPaper');
        if (paper) paper.hidden = true;
        if (roomPerson) {
          roomPerson.src = 'assets/P_side.png';
          roomPerson.style.left = '57.8%';
          roomPerson.style.top = '57.2%';
          roomPerson.style.transform = 'translate(-50%, -50%)';
          roomPerson.dataset.standing = 'true';
        }
        stage.classList.add('is-room-scene');
        setTimeout(() => {
          updateRoomCharacterDepth();
          beginRoomPlayerMovement(roomPerson);
        }, 0);
        return;
      }
      if (debugMode === '2') {
        cover.hidden = true;
        if (roomScene) roomScene.hidden = true;
        startPrologue();
        return;
      }
      /* 演示模式：暂时跳过 905 前置剧情，直接进入旧通讯流程。 */
      if (debugMode === '3') {
        cover.hidden = true;
        enterHq2Base();
        return;
      }
      if (debugMode === '4') {
        cover.hidden = true;
        if (roomScene) roomScene.hidden = true;
        analysisProgress.started = true;
        analysisProgress.complete = true;
        analysisProgress.completedOnce = true;
        analysisStoryProgress.seen = true;
        analysisStoryProgress.active = false;
        analysisStoryProgress.finished = true;
        enterHqBase();
        return;
      }
      if (debugMode === '5') {
        cover.hidden = true;
        if (roomScene) roomScene.hidden = true;
        analysisProgress.started = true;
        analysisProgress.complete = true;
        analysisProgress.completedOnce = true;
        analysisStoryProgress.seen = true;
        analysisStoryProgress.active = false;
        analysisStoryProgress.finished = true;
        startCorridorRitual(16600);
        const corridorScene = document.getElementById('corridorScene');
        const corridorPerson = document.getElementById('corridorPerson');
        if (corridorScene) corridorScene.hidden = false;
        if (corridorPerson) corridorPerson.hidden = false;
        beginCorridorPlayerMovement(corridorPerson);
        window.dispatchEvent(new CustomEvent('corridor:resume', {
          detail: { x: 23.44, y: 58.89, facing: 'right' }
        }));
        return;
      }
      if (debugMode === '6') {
        cover.hidden = true;
        if (roomScene) roomScene.hidden = true;
        analysisProgress.started = true;
        analysisProgress.complete = true;
        analysisProgress.completedOnce = true;
        analysisStoryProgress.seen = true;
        analysisStoryProgress.active = false;
        analysisStoryProgress.finished = true;
        startCorridorRitual(20600);
        const corridorScene = document.getElementById('corridorScene');
        const corridorPerson = document.getElementById('corridorPerson');
        if (corridorScene) corridorScene.hidden = false;
        if (corridorPerson) corridorPerson.hidden = false;
        beginCorridorPlayerMovement(corridorPerson);
        window.dispatchEvent(new CustomEvent('corridor:resume', {
          detail: {
            x: 79.3,
            y: 76.2,
            facing: 'up',
            floor: 11,
            servicesUnlocked: true,
            departureDialogueHandled: true
          }
        }));
        return;
      }
      if (debugMode === '7') {
        cover.hidden = true;
        if (roomScene) roomScene.hidden = true;
        const corridorScene = document.getElementById('corridorScene');
        const corridorPerson = document.getElementById('corridorPerson');
        if (corridorScene) corridorScene.hidden = false;
        if (corridorPerson) corridorPerson.hidden = false;
        beginCorridorPlayerMovement(corridorPerson);
        window.dispatchEvent(new CustomEvent('corridor:resume', {
          detail: {
            x: 79.3,
            y: 76.2,
            facing: 'up',
            floor: 11,
            servicesUnlocked: true,
            departureDialogueHandled: true
          }
        }));
        window.dispatchEvent(new CustomEvent(
          'game:debug-start-ironhead-arrival'
        ));
        return;
      }
      if (demoStartInComms) {
        cover.hidden = true;
        if (roomScene) roomScene.hidden = true;
        startPrologue();
        return;
      }
      cover.classList.add('is-blackout');
      if (line) line.style.opacity = '1';
      const lineStartedAt = performance.now();
      setTimeout(() => {
        let revealed = false;
        const reveal = () => {
          if (revealed) return;
          revealed = true;
          cover.hidden = true;
          stage.classList.add('is-room-scene');
          setTimeout(updateRoomCharacterDepth, 0);
          if (elderSpeech) {
            elderSpeech.hidden = false;
            setTimeout(() => {
              elderSpeech.hidden = true;
              if (roomPerson) roomPerson.src = 'assets/P.png';
              setTimeout(updateRoomCharacterDepth, 0);
              setTimeout(() => {
                if (roomDialogue) {
                  roomDialogue.hidden = false;
                  if (!roomPlotStarted) {
                    roomPlotStarted = true;
                    startRoomPlot(
                      roomDialogue,
                      roomDialogueName,
                      roomDialogueText,
                      () => standRoomPerson(roomPerson)
                    );
                  }
                }
              }, 500);
            }, 1000);
          }
        };
        const startedAt = performance.now();
        const timer = setInterval(() => {
          const progress = Math.min(1, (performance.now() - startedAt) / 3000);
          const eased = progress * progress * progress;
          const value = Math.round(255 * eased);
          cover.style.backgroundColor =
            'rgb(' + value + ',' + value + ',' + value + ')';
          if (line) {
            const lineFade = Math.min(1,
              (performance.now() - lineStartedAt) / 2000);
            line.style.opacity = String(1 - lineFade);
          }
          if (progress >= 1) {
            clearInterval(timer);
            reveal();
          }
        }, 16);
      }, 120);
    });
    if (debugInput) {
      debugInput.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        button.click();
      });
    }
  }

  function blockEscapeDuringDialogue(event) {
    if (event.key !== 'Escape') return;
    if (!document.querySelector('.room-dialogue:not([hidden])')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function standRoomPerson(person) {
    if (!person) return Promise.resolve();
    if (person.dataset.standing === 'true') {
      person.src = 'assets/P_side.png';
      return Promise.resolve();
    }
    person.dataset.standing = 'true';
    const duration = (CFG.dialogue && CFG.dialogue.poseTurnMs) || 1000;
    const startedAt = performance.now();
    return new Promise((resolve) => {
      const timer = setInterval(() => {
        const progress = Math.min(1, (performance.now() - startedAt) / duration);
        const eased = progress < .5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        const angle = 180 + 180 * eased;
        person.style.transform =
          'translate(-50%, -50%) rotate(' + angle.toFixed(2) + 'deg)';
        if (progress >= 1) {
          clearInterval(timer);
          person.style.transform = 'translate(-50%, -50%)';
          person.src = 'assets/P_side.png';
          setTimeout(updateRoomCharacterDepth, 0);
          setTimeout(resolve, 0);
        }
      }, 16);
    });
  }

  function beginRoomPlayerMovement(person) {
    if (!person || person.dataset.movementEnabled === 'true') return;
    person.dataset.movementEnabled = 'true';
    updateRoomCharacterDepth();
    const M = CFG.roomMovement || {};
    const bounds = (M.bounds || []).map((point) => ({
      x: point[0],
      y: point[1]
    }));
    const speed = M.speedPctPerSecond || 27;
    const playerHeight = 21.42;
    const halfHeight = playerHeight / 2;
    const keys = new Set();
    let x = parseFloat(person.style.left);
    let y = parseFloat(person.style.top);
    if (!isFinite(x)) x = 57.8;
    if (!isFinite(y)) y = 57.2;
    person.style.left = x + '%';
    person.style.top = y + '%';
    let facing = 'right';
    const interactionBubble = document.getElementById('roomInteractionBubble');
    const dialogueBox = document.getElementById('roomDialogue');
    const dialogueName = document.getElementById('roomDialogueName');
    const dialogueText = document.getElementById('roomDialogueText');
    const investigationOverlay = document.getElementById('investigationOverlay');
    const investigationName = document.getElementById('investigationName');
    const investigationBig = document.getElementById('investigationBig');
    const investigationInfo = document.getElementById('investigationInfo');
    const investigationExit = document.getElementById('investigationExit');
    const roomElder = document.getElementById('roomElder');
    const roomElderName = document.getElementById('roomElderName');
    const interactions = CFG.roomInteractions || [];
    const interactionRadius = M.interactionRadius || 14;
    let activeInteraction = null;
    let interactionLocked = false;
    const characterChoiceEl = document.getElementById('roomCharacterChoice');
    const characterChoiceButtons = characterChoiceEl
      ? Array.from(characterChoiceEl.querySelectorAll('button'))
      : [];
    let characterChoiceTarget = null;
    let characterChoiceKeyHandler = null;
    let characterActionKeyHandler = null;
    let activeInteractionDialogueCleanup = null;
    let activeCharacterActionTarget = null;

    const setFacing = (direction) => {
      if (direction === facing && person.dataset.facing === direction) return;
      facing = direction;
      person.dataset.facing = direction;
      if (direction === 'up') {
        person.src = 'assets/P_back.png';
        person.style.transform = 'translate(-50%, -50%)';
      } else if (direction === 'down') {
        person.src = 'assets/P.png';
        person.style.transform = 'translate(-50%, -50%)';
      } else if (direction === 'left') {
        person.src = 'assets/P_side.png';
        person.style.transform = 'translate(-50%, -50%) scaleX(-1)';
      } else {
        person.src = 'assets/P_side.png';
        person.style.transform = 'translate(-50%, -50%)';
      }
    };

    const refreshElderName = () => {
      if (!roomElderName) return;
      roomElderName.textContent = characterDisplayName('bb905');
      roomElderName.hidden = false;
      positionNameAtSpriteCenter(roomElderName, roomElder);
    };

    const showInvestigation = (target) => {
      if (!investigationOverlay || !target) return;
      const data = oldManInvestigationData(roomProgress.visitedCorridor);
      if (investigationName) investigationName.textContent = data.name;
      if (investigationBig) investigationBig.src = data.big;
      if (investigationInfo) investigationInfo.textContent = data.info;
      investigationOverlay.hidden = false;
    };

    const showInteractionDialogue = (lines, done) => {
      if (!dialogueBox || !dialogueName || !dialogueText || !lines || !lines.length) {
        if (done) done();
        return;
      }
      dialogueBox.dataset.mode = 'interaction';
      dialogueBox.hidden = false;
      let index = 0;
      let timer = null;
      let completeText = '';
      let complete = false;

      const finishTyping = () => {
        if (!timer) return;
        clearInterval(timer);
        timer = null;
        dialogueText.textContent = completeText;
        complete = true;
        dialogueBox.classList.add('is-complete');
        dialogueBox.classList.remove('is-typing');
      };

      const showLine = () => {
        if (timer) clearInterval(timer);
        timer = null;
        complete = false;
        dialogueBox.classList.remove('is-complete');
        dialogueBox.classList.add('is-typing');
        const raw = String(lines[index] || '');
        const match = raw.match(/^([^：:]+)[：:]([\s\S]*)$/);
        if (match) {
          dialogueName.textContent = match[1].trim();
          dialogueName.hidden = false;
          completeText = match[2];
        } else {
          dialogueName.textContent = '';
          dialogueName.hidden = true;
          completeText = raw;
        }
        dialogueText.textContent = '';
        const delay = (CFG.dialogue && CFG.dialogue.charDelay) || 38;
        let charIndex = 0;
        timer = setInterval(() => {
          charIndex += 1;
          dialogueText.textContent = completeText.slice(0, charIndex);
          if (charIndex >= completeText.length) finishTyping();
        }, delay);
      };

      const cleanup = () => {
        if (timer) clearInterval(timer);
        timer = null;
        dialogueBox.hidden = true;
        delete dialogueBox.dataset.mode;
        dialogueBox.removeEventListener('click', advance);
        window.removeEventListener('keydown', onKey);
        if (activeInteractionDialogueCleanup === cleanup) {
          activeInteractionDialogueCleanup = null;
        }
        interactionLocked = false;
        keys.clear();
        if (done) done();
      };

      const advance = () => {
        if (dialogueBox.hidden || dialogueBox.dataset.mode !== 'interaction') return;
        if (timer) {
          finishTyping();
          return;
        }
        if (!complete) return;
        if (index < lines.length - 1) {
          index += 1;
          showLine();
        } else {
          cleanup();
        }
      };

      const onKey = (event) => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        if (dialogueBox.hidden || dialogueBox.dataset.mode !== 'interaction') return;
        event.preventDefault();
        advance();
      };

      dialogueBox.addEventListener('click', advance);
      window.addEventListener('keydown', onKey);
      activeInteractionDialogueCleanup = cleanup;
      showLine();
    };

    const restoreCharacterBubble = (target) => {
      if (!characterChoiceEl || !target) return;
      characterChoiceEl.hidden = true;
      if (activeInteractionDialogueCleanup) {
        const cleanup = activeInteractionDialogueCleanup;
        activeInteractionDialogueCleanup = null;
        cleanup();
      }
      if (characterChoiceKeyHandler) {
        window.removeEventListener('keydown', characterChoiceKeyHandler);
        characterChoiceKeyHandler = null;
      }
      if (characterActionKeyHandler) {
        window.removeEventListener('keydown', characterActionKeyHandler);
        characterActionKeyHandler = null;
      }
      if (investigationOverlay) investigationOverlay.hidden = true;
      activeCharacterActionTarget = null;
      interactionLocked = false;
      keys.clear();
      activeInteraction = target;
      characterChoiceTarget = null;
      refreshElderName();
      if (interactionBubble && activeInteraction) {
        interactionBubble.style.left = activeInteraction.bubble.left + '%';
        interactionBubble.style.top = activeInteraction.bubble.top + '%';
        interactionBubble.style.transform =
          activeInteraction.bubble.transform || 'none';
        interactionBubble.hidden = false;
      }
    };

    const chooseCharacterAction = (action) => {
      if (!characterChoiceTarget) return;
      const target = characterChoiceTarget;
      if (characterChoiceEl) characterChoiceEl.hidden = true;
      if (characterChoiceKeyHandler) {
        window.removeEventListener('keydown', characterChoiceKeyHandler);
        characterChoiceKeyHandler = null;
      }
      characterChoiceTarget = null;
      const centerX = (target.rect[0] + target.rect[2]) / 2 / 512 * 100;
      const centerY = (target.rect[1] + target.rect[3]) / 2 / 512 * 100;
      const dx = centerX - x;
      const dy = centerY - y;
      setFacing(Math.abs(dx) >= Math.abs(dy)
        ? (dx < 0 ? 'left' : 'right')
        : (dy < 0 ? 'up' : 'down'));
      activeCharacterActionTarget = target;
      characterActionKeyHandler = (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        restoreCharacterBubble(target);
        window.dispatchEvent(new CustomEvent('game:npc-action-cancel', {
          detail: { targetId: target.id }
        }));
      };
      window.addEventListener('keydown', characterActionKeyHandler);
      window.dispatchEvent(new CustomEvent('game:npc-action', {
        detail: { action: action, targetId: target.id }
      }));
      if (action === 'investigate') {
        showInvestigation(target);
      }
      if (action === 'talk') {
        window.removeEventListener('keydown', characterActionKeyHandler);
        characterActionKeyHandler = null;
        showInteractionDialogue(['老头：请回你家，就在对门。'], () => {
          refreshElderName();
        });
      }
    };

    const showCharacterChoice = (target) => {
      if (!characterChoiceEl || !target) return;
      interactionLocked = true;
      keys.clear();
      characterChoiceTarget = target;
      if (interactionBubble) {
        characterChoiceEl.style.left =
          (parseFloat(interactionBubble.style.left) + 3) + '%';
        characterChoiceEl.style.top = interactionBubble.style.top;
        interactionBubble.hidden = true;
      }
      characterChoiceEl.hidden = false;
      characterChoiceKeyHandler = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          restoreCharacterBubble(characterChoiceTarget);
        } else if (event.code === 'KeyW') {
          event.preventDefault();
          chooseCharacterAction('investigate');
        } else if (event.code === 'KeyS') {
          event.preventDefault();
          chooseCharacterAction('talk');
        }
      };
      window.addEventListener('keydown', characterChoiceKeyHandler);
    };

    const startInteraction = (target) => {
      if (!target || interactionLocked) return;
      interactionLocked = true;
      keys.clear();
      activeInteraction = null;
      if (interactionBubble) interactionBubble.hidden = true;
      if (target.id === 'death') {
        roomProgress.seenPortrait = true;
      }
      if (target.kind === 'character') {
        showCharacterChoice(target);
        return;
      }
      if (target.action === 'corridor') {
        roomProgress.visitedCorridor = true;
        refreshElderName();
        const roomScene = document.getElementById('roomScene');
        const corridorScene = document.getElementById('corridorScene');
        if (dialogueBox) dialogueBox.hidden = true;
        if (roomScene) roomScene.hidden = true;
        if (corridorScene) corridorScene.hidden = false;
        const corridorPerson = document.getElementById('corridorPerson');
        if (corridorPerson) {
          corridorPerson.hidden = false;
          beginCorridorPlayerMovement(corridorPerson);
        }
        return;
      }
      if (!target.lines) {
        interactionLocked = false;
        return;
      }
      showInteractionDialogue(target.lines);
    };

    characterChoiceButtons.forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        if (button.dataset.action === 'exit') {
          restoreCharacterBubble(characterChoiceTarget);
        } else {
          chooseCharacterAction(button.dataset.action);
        }
      });
    });

    if (investigationExit) {
      investigationExit.addEventListener('click', (event) => {
        event.stopPropagation();
        if (activeCharacterActionTarget) {
          restoreCharacterBubble(activeCharacterActionTarget);
        }
      });
    }

    const updateObjectInteraction = () => {
      const setDoorHighlights = (closest) => {
        interactions.forEach((interaction) => {
          if (!interaction.targetId) return;
          const door = document.getElementById(interaction.targetId);
          if (door) {
            door.classList.toggle(
              'door-interactable',
              !interactionLocked && closest === interaction
            );
          }
        });
      };
      if (!interactionBubble || interactionLocked) {
        setDoorHighlights(null);
        return;
      }
      const footX = x / 100 * 512;
      const footY = (y + halfHeight) / 100 * 512;
      let closestCharacter = null;
      let closestDoor = null;
      let closestOther = null;
      let characterDistance = Infinity;
      let doorDistance = Infinity;
      let otherDistance = Infinity;
      interactions.forEach((interaction) => {
        const rect = interaction.rect || [0, 0, 0, 0];
        const nearX = Math.max(rect[0], Math.min(footX, rect[2]));
        const nearY = Math.max(rect[1], Math.min(footY, rect[3]));
        const distance = Math.hypot(footX - nearX, footY - nearY);
        if (distance > interactionRadius) return;
        if (interaction.kind === 'character' && distance < characterDistance) {
          closestCharacter = interaction;
          characterDistance = distance;
        } else if (interaction.kind === 'door' && distance < doorDistance) {
          closestDoor = interaction;
          doorDistance = distance;
        } else if (!interaction.kind && distance < otherDistance) {
          closestOther = interaction;
          otherDistance = distance;
        }
      });
      const closest = closestCharacter || closestDoor || closestOther;
      if (!closest) {
        setDoorHighlights(null);
        activeInteraction = null;
        interactionBubble.hidden = true;
        return;
      }
      setDoorHighlights(closest);
      activeInteraction = closest;
      interactionBubble.hidden = false;
      interactionBubble.style.left = closest.bubble.left + '%';
      interactionBubble.style.top = closest.bubble.top + '%';
      interactionBubble.style.transform = closest.bubble.transform || 'none';
    };

    const canStandAt = (nextX, nextY) => {
      const foot = { x: nextX, y: nextY + halfHeight };
      return !bounds.length || pointInPolygon(foot, bounds);
    };

    if (interactionBubble) {
      interactionBubble.addEventListener('click', (event) => {
        event.stopPropagation();
        if (!interactionBubble.hidden) startInteraction(activeInteraction);
      });
    }

    window.addEventListener('keydown', (event) => {
      if (event.code === 'KeyE') {
        if (interactionBubble && !interactionBubble.hidden && !interactionLocked) {
          event.preventDefault();
          event.stopImmediatePropagation();
          startInteraction(activeInteraction);
        }
        return;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
      ].indexOf(event.code) < 0) return;
      event.preventDefault();
      if (interactionLocked) return;
      keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
      ].indexOf(event.code) < 0) return;
      event.preventDefault();
      keys.delete(event.code);
    });
    window.addEventListener('room:return', (event) => {
      const detail = event.detail || {};
      x = isFinite(detail.x) ? detail.x : 72.85;
      y = isFinite(detail.y) ? detail.y : 20.54;
      person.style.left = x + '%';
      person.style.top = y + '%';
      interactionLocked = false;
      keys.clear();
      activeInteraction = null;
      if (interactionBubble) interactionBubble.hidden = true;
      setFacing(detail.facing || 'down');
      updateRoomCharacterDepth();
      refreshElderName();
    });

    let lastTime = performance.now();
    setInterval(() => {
      const now = performance.now();
      const dt = Math.min(.05, (now - lastTime) / 1000);
      lastTime = now;
      if (interactionLocked) {
        keys.clear();
        return;
      }
      let moveX = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      let moveY = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) -
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
      if (!moveX && !moveY) {
        updateObjectInteraction();
        return;
      }
      const length = Math.hypot(moveX, moveY) || 1;
      moveX = moveX / length * speed * dt;
      moveY = moveY / length * speed * dt;

      let appliedX = 0;
      let appliedY = 0;
      if (canStandAt(x + moveX, y + moveY)) {
        appliedX = moveX;
        appliedY = moveY;
      } else if (canStandAt(x + moveX, y)) {
        appliedX = moveX;
      } else if (canStandAt(x, y + moveY)) {
        appliedY = moveY;
      }
      if (appliedX || appliedY) {
        x += appliedX;
        y += appliedY;
        person.style.left = x + '%';
        person.style.top = y + '%';
        updateRoomCharacterDepth();
        setFacing(Math.abs(appliedX) >= Math.abs(appliedY)
          ? (appliedX < 0 ? 'left' : 'right')
          : (appliedY < 0 ? 'up' : 'down'));
      }
      updateObjectInteraction();
    }, 16);
  }

  function beginCorridorPlayerMovement(person) {
    if (!person) return;
    if (person.dataset.movementEnabled === 'true') {
      window.dispatchEvent(new CustomEvent('corridor:resume'));
      return;
    }
    person.dataset.movementEnabled = 'true';
    const M = CFG.corridorMovement || {};
    const bounds = (M.bounds || []).map((point) => ({
      x: point[0],
      y: point[1]
    }));
    const areas = [bounds].concat((M.extraAreas || []).map((area) =>
      area.map((point) => ({ x: point[0], y: point[1] }))
    )).filter((area) => area.length);
    const speed = M.speedPctPerSecond || 15;
    const halfHeight = 16.065 / 2;
    const keys = new Set();
    let x = parseFloat(person.style.left);
    let y = parseFloat(person.style.top);
    if (!isFinite(x)) x = 23.44;
    if (!isFinite(y)) y = 58.89;
    person.style.left = x + '%';
    person.style.top = y + '%';
    let facing = 'right';

    const setFacing = (direction) => {
      if (direction === facing && person.dataset.facing === direction) return;
      facing = direction;
      person.dataset.facing = direction;
      if (direction === 'up') {
        person.src = 'assets/P_back.png';
        person.style.transform = 'translate(-50%, -50%)';
      } else if (direction === 'down') {
        person.src = 'assets/P.png';
        person.style.transform = 'translate(-50%, -50%)';
      } else if (direction === 'left') {
        person.src = 'assets/P_side.png';
        person.style.transform = 'translate(-50%, -50%) scaleX(-1)';
      } else {
        person.src = 'assets/P_side.png';
        person.style.transform = 'translate(-50%, -50%)';
      }
    };

    const canStandAt = (nextX, nextY) => {
      const foot = { x: nextX, y: nextY + halfHeight };
      const insideElevator = foot.x >= elevatorArea[0] &&
        foot.x <= elevatorArea[2] &&
        foot.y >= elevatorArea[1] &&
        foot.y <= elevatorArea[3];
      if (corridorRitualClock.started &&
          insideElevator &&
          !ritualState.elevator.accessible) {
        return false;
      }
      return !areas.length || areas.some((area) => pointInPolygon(foot, area));
    };

    const doorInteractions = CFG.corridorInteractions || [];
    const corridorScene = document.getElementById('corridorScene');
    const doorBubble = document.getElementById('corridorInteractionBubble');
    const corridorDialogue = document.getElementById('corridorDialogue');
    const corridorDialogueName = document.getElementById('corridorDialogueName');
    const corridorDialogueText = document.getElementById('corridorDialogueText');
    const doorChoice = document.getElementById('corridorDoorChoice');
    const doorChoiceButtons = doorChoice
      ? Array.from(doorChoice.querySelectorAll('button'))
      : [];
    const stairChoice = document.getElementById('corridorStairChoice');
    const stairChoiceButtons = stairChoice
      ? Array.from(stairChoice.querySelectorAll('button'))
      : [];
    const npcChoice = document.getElementById('corridorNpcChoice');
    const npcChoiceButtons = npcChoice
      ? Array.from(npcChoice.querySelectorAll('button'))
      : [];
    const oldManElement = document.getElementById('corridorOldMan');
    const landladyElement = document.getElementById('corridorLandlady');
    const bb1001Element = document.getElementById('corridorBb1001');
    const bb1104Element = document.getElementById('corridorBb1104');
    const elevenBeggarElement = document.getElementById('corridorElevenBeggar');
    const beggarPaperElement = document.getElementById('corridorBeggarPaper');
    const beggarKElement = document.getElementById('corridorBeggarK');
    const beggarNameElement = document.getElementById('corridorBeggarName');
    const beggarBeerElement = document.getElementById('corridorBeggarBeer');
    const oldManNameElement = document.getElementById('corridorOldManName');
    const landladyNameElement = document.getElementById('corridorLandladyName');
    const bb1001NameElement = document.getElementById('corridorBb1001Name');
    const bb1104NameElement = document.getElementById('corridorBb1104Name');
    const corridorSpeakingBubble =
      document.getElementById('corridorSpeakingBubble');
    const elevatorDisplay = document.getElementById('corridorElevatorDisplay');
    const elevatorFloor = document.getElementById('corridorElevatorFloor');
    const overheard = document.getElementById('corridorOverheard');
    const overheardName = document.getElementById('corridorOverheardName');
    const overheardText = document.getElementById('corridorOverheardText');
    const investigationOverlay = document.getElementById('investigationOverlay');
    const investigationName = document.getElementById('investigationName');
    const investigationBig = document.getElementById('investigationBig');
    const investigationInfo = document.getElementById('investigationInfo');
    const investigationExit = document.getElementById('investigationExit');
    const elevatorScene = document.getElementById('elevatorScene');
    const elevatorSceneFloor = document.getElementById('elevatorSceneFloor');
    const elevatorFloorButtons = document.getElementById('elevatorFloorButtons');
    const elevatorLeaveButton = document.getElementById('elevatorLeaveButton');
    const elevatorDialogue = document.getElementById('elevatorDialogue');
    const elevatorDialogueText = document.getElementById('elevatorDialogueText');
    const corridorIronhead = document.getElementById('corridorIronhead');
    const corridorIronheadName =
      document.getElementById('corridorIronheadName');
    if (oldManNameElement) {
      oldManNameElement.textContent = characterDisplayName('bb905');
    }
    if (landladyNameElement) {
      landladyNameElement.textContent = characterDisplayName('bb301');
    }
    if (bb1001NameElement) {
      bb1001NameElement.textContent = characterDisplayName('bb1001');
    }
    if (bb1104NameElement) {
      bb1104NameElement.textContent = characterDisplayName('bb1104');
    }
    if (corridorIronheadName) {
      corridorIronheadName.textContent =
        characterDisplayName('ironhead');
    }
    if (beggarNameElement) {
      beggarNameElement.textContent = characterDisplayName('K');
    }
    const ritualConfig = CFG.corridorRitual || {};
    const overheardConfig = ritualConfig.overheard || {};
    const ritualRoute = ritualConfig.route || {};
    const oldManConfig = ritualConfig.oldMan || {};
    const landladyConfig = ritualConfig.landlady || {};
    const elevatorConfig = ritualConfig.elevator || {};
    const stairConfig = ritualConfig.stairs || {};
    const floorElevenConversationConfig =
      ritualConfig.floorElevenConversation || {};
    const floorElevenThugSprites =
      ritualConfig.floorElevenThugSprites || {};
    const floorElevenTalkConfig = ritualConfig.floorElevenTalk || {};
    const floorElevenExitConfig = ritualConfig.floorElevenExit || {};
    const floorElevenAfterExitConfig =
      ritualConfig.floorElevenAfterExit || {};
    const ironheadArrivalConfig = ritualConfig.ironheadArrival || {};
    const floorElevenInterruptionConfig =
      ritualConfig.floorElevenInterruption || {};
    const beggarConfig = oldManConfig.floorElevenBeggar || {};
    const floorLabelLayout = ritualConfig.floorLabels || [];
    const elevatorArea = elevatorConfig.area || [74.3, 84.7, 84.6, 100];
    const elevatorApproachArea =
      elevatorConfig.approachArea || [74.3, 78.89, 84.6, 84.7];
    const placeBeggarImage = (element, placement) => {
      if (!element || !placement) return;
      element.style.left = placement.left + '%';
      element.style.top = placement.top + '%';
      element.style.width = placement.width + '%';
      if (placement.height != null) {
        element.style.height = placement.height + '%';
      }
    };
    placeBeggarImage(beggarPaperElement, beggarConfig.paper);
    placeBeggarImage(beggarKElement, beggarConfig.k);
    placeBeggarImage(beggarBeerElement, beggarConfig.beer);
    if (elevatorDisplay) {
      const display = elevatorConfig.display || {};
      elevatorDisplay.style.left = (display.left || 79.35) + '%';
      elevatorDisplay.style.top = (display.top || 84.2) + '%';
    }
    let activeDoor = null;
    let activeNpc = null;
    let activeElevator = false;
    let activeStairDoor = null;
    let npcChoiceTarget = null;
    let doorLocked = false;
    let corridorInvestigationOpen = false;
    let corridorServicesUnlocked = false;
    let corridorFloor = 9;
    let floorElevenLocked = false;
    let stairTransitioning = false;
    let elevatorEntered = false;
    const elevatorRide = {
      floor: 9,
      exactFloor: 9,
      targetFloor: null,
      direction: 0,
      requests: new Set(),
      moving: false,
      arrived: true,
      timer: null,
      dwellTimer: null
    };
    const elevatorSummon = {
      requested: false,
      targetFloor: null,
      fromFloor: null,
      departAt: null,
      arriveAt: null
    };
    let forcedOldManDirection = null;
    const forcedNpcDirections = new Map();
    let oldManDepartureDialogueShown = false;
    let lastElevatorFloor = '';
    let lastOverheardLine = -1;
    let lastOverheardChars = -1;
    const instantOverheard = {
      active: false,
      name: '',
      text: '',
      timer: null,
      onComplete: null,
      resumeOnHide: false
    };
    const floorElevenOverheard = {
      active: false,
      done: false,
      startedAt: 0,
      lineIndex: -1,
      charCount: -1
    };
    const floorElevenExit = {
      active: false,
      done: false,
      startedAt: 0,
      oldManFloor: 11,
      elevatorFloor: 11,
      thugs: {}
    };
    const floorElevenAfterExit = {
      started: false,
      dialogueDone: false,
      walking: false,
      kGone: false,
      done: false,
      kStanding: false,
      k: null
    };
    const ironheadArrivalState = {
      active: false,
      done: false,
      startedAt: 0,
      pausedAt: null,
      pausedMs: 0,
      phase: 'idle',
      floor: 1,
      x: 0,
      y: 0,
      visible: false
    };
    const floorElevenInterruption = {
      active: false,
      done: false,
      startedAt: 0,
      lockUntilThugsGone: false,
      movementBlocked: false,
      playerDown: false,
      kStanding: false,
      supplementActive: false,
      overheardResumed: false,
      maozi: null,
      k: null,
      player: null,
      resumeLineIndex: -1,
      resumeElapsedMs: 0
    };
    const floorElevenStepOffsets = {
      bb905: { x: 0 },
      bb1001: { x: 0 },
      bb1104: { x: 0 }
    };
    const floorElevenWritingSteps = new Set();
    const floorLabelElements = floorLabelLayout.map((rect, index) => {
      if (!corridorScene) return null;
      const element = document.createElement('div');
      element.className = 'corridor-floor-label';
      element.dataset.roomIndex = String(index + 1);
      element.style.left = rect.left + '%';
      element.style.top = rect.top + '%';
      element.style.width = rect.width + '%';
      element.style.height = rect.height + '%';
      corridorScene.appendChild(element);
      return element;
    }).filter(Boolean);
    const doorNumberOnFloor = (roomIndex) => (
      corridorFloor * 100 + roomIndex
    );
    const updateCorridorFloorLabels = () => {
      floorLabelElements.forEach((element, index) => {
        element.textContent = String(doorNumberOnFloor(index + 1));
      });
    };
    updateCorridorFloorLabels();
    const elevatorFloorButtonElements = [];
    if (elevatorFloorButtons) {
      for (let floor = 1; floor <= 11; floor += 1) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'elevator-floor-button';
        button.dataset.floor = String(floor);
        button.textContent = String(floor);
        button.addEventListener('click', () => toggleElevatorFloor(floor));
        elevatorFloorButtons.appendChild(button);
        elevatorFloorButtonElements.push(button);
      }
    }
    const ritualState = {
      oldMan: {
        x: oldManConfig.x || 23.44,
        y: oldManConfig.y || 58.89,
        visible: false
      },
      landlady: {
        x: landladyConfig.x || 30.2,
        y: landladyConfig.y || 58.89,
        visible: false
      },
      elevator: {
        accessible: false,
        boardingLocked: false,
        floor: 9,
        atCurrentFloor: false
      }
    };

    const ritualPath = (startX, startY) => [
      { x: startX, y: startY },
      { x: ritualRoute.corridorX || 58, y: startY },
      { x: ritualRoute.corridorX || 58, y: ritualRoute.approachY || 70.86 },
      { x: ritualRoute.approachX || 72.7, y: ritualRoute.approachY || 70.86 }
    ];
    const pointOnPath = (points, progress) => {
      const lengths = [];
      let total = 0;
      for (let index = 1; index < points.length; index += 1) {
        const length = Math.hypot(
          points[index].x - points[index - 1].x,
          points[index].y - points[index - 1].y
        );
        lengths.push(length);
        total += length;
      }
      let remaining = Math.max(0, Math.min(1, progress)) * total;
      for (let index = 0; index < lengths.length; index += 1) {
        if (remaining <= lengths[index]) {
          const ratio = lengths[index] ? remaining / lengths[index] : 0;
          return {
            x: points[index].x +
              (points[index + 1].x - points[index].x) * ratio,
            y: points[index].y +
              (points[index + 1].y - points[index].y) * ratio
          };
        }
        remaining -= lengths[index];
      }
      return points[points.length - 1];
    };
    const pathLength = (points) => {
      let total = 0;
      for (let index = 1; index < points.length; index += 1) {
        total += Math.hypot(
          points[index].x - points[index - 1].x,
          points[index].y - points[index - 1].y
        );
      }
      return total;
    };
    const pathDirectionAt = (points, progress) => {
      const before = pointOnPath(points, Math.max(0, progress - .002));
      const after = pointOnPath(points, Math.min(1, progress + .002));
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx < 0 ? 'left' : 'right';
      }
      return dy < 0 ? 'up' : 'down';
    };
    const setNpcPosition = (
      element,
      target,
      direction,
      sprites,
      nameElement,
      nameRaiseRatio = 0
    ) => {
      if (!element || !target) return;
      const art = sprites || {};
      const facingDirection = art.facingDirection || direction;
      const sprite = direction === 'up'
        ? (art.back || art.side || art.front)
        : direction === 'down'
          ? (art.front || art.side || art.back)
          : (art.side || art.front || art.back);
      if (sprite && element.getAttribute('src') !== sprite) {
        element.src = sprite;
      }
      element.style.left = target.x + '%';
      element.style.top = target.y + '%';
      element.dataset.direction = direction;
      const sideFacing = art.sideFacing || 'left';
      const usesSideSprite =
        direction === 'left' ||
        direction === 'right' ||
        (direction === 'up' && !art.back) ||
        (direction === 'down' && !art.front);
      const shouldFlip =
        usesSideSprite &&
        ((facingDirection === 'left' && sideFacing === 'right') ||
         (facingDirection === 'right' && sideFacing === 'left'));
      element.classList.toggle('is-facing-right', shouldFlip);
      element.hidden = !target.visible;
      if (nameElement) {
        nameElement.style.left = target.x + '%';
        nameElement.style.top =
          (target.y - 10.5 +
            spriteSpanPercent(element) * (.1 - nameRaiseRatio)) + '%';
        nameElement.hidden = !target.visible;
        if (target.visible) fitNameTagToSprite(nameElement, element);
      }
    };
    const floorElevenSpeakerPosition = (speakerId) => {
      if (speakerId === 'bb905') {
        return ritualState.oldMan.visible ? ritualState.oldMan : null;
      }
      if ((speakerId === 'bb1001' || speakerId === 'bb1104') &&
          floorElevenExit.active &&
          floorElevenExit.thugs[speakerId]) {
        const target = floorElevenExit.thugs[speakerId];
        return target.visible ? target : null;
      }
      const meeting = oldManConfig.floorElevenMeeting || {};
      const position = meeting[speakerId];
      if (!position || corridorFloor !== 11) return null;
      return {
        x: position.x + (floorElevenStepOffsets[speakerId]?.x || 0),
        y: position.y
      };
    };
    const floorElevenSpeakerElement = (speakerId) => {
      if (speakerId === 'bb905') return oldManElement;
      if (speakerId === 'bb1001') return bb1001Element;
      if (speakerId === 'bb1104') return bb1104Element;
      return null;
    };
    let activeCorridorSpeakerElement = null;
    let corridorBubbleYielding = false;
    const positionCorridorSpeakingBubble = (
      speaker,
      speakerElement,
      yieldToInteraction
    ) => {
      if (!corridorSpeakingBubble) return false;
      if (!speaker || !speakerElement) {
        corridorSpeakingBubble.hidden = true;
        activeCorridorSpeakerElement = null;
        corridorBubbleYielding = false;
        return false;
      }
      const bubbleWidth = spriteSpanPercent(corridorSpeakingBubble, 'width');
      corridorBubbleYielding = !!yieldToInteraction;
      const left =
        corridorBubbleYielding
          ? speaker.x + 2.5 - bubbleWidth / 2
          : speaker.x + 4 - spriteSpanPercent(speakerElement, 'width') * .27;
      activeCorridorSpeakerElement = speakerElement;
      corridorSpeakingBubble.style.left = left + '%';
      corridorSpeakingBubble.style.top =
        (speaker.y + (corridorBubbleYielding ? -12 : -7.5)) + '%';
      corridorSpeakingBubble.hidden = false;
      return true;
    };
    const followCorridorSpeakingBubble = () => {
      if (!corridorSpeakingBubble ||
          corridorSpeakingBubble.hidden ||
          !activeCorridorSpeakerElement ||
          !corridorScene ||
          activeCorridorSpeakerElement.hidden) {
        return;
      }
      const sceneRect = corridorScene.getBoundingClientRect();
      const spriteRect = activeCorridorSpeakerElement.getBoundingClientRect();
      if (!sceneRect.width || !sceneRect.height ||
          !spriteRect.width || !spriteRect.height) {
        corridorSpeakingBubble.hidden = true;
        return;
      }
      const centerX =
        (spriteRect.left + spriteRect.width / 2 - sceneRect.left) /
        sceneRect.width * 100;
      const centerY =
        (spriteRect.top + spriteRect.height / 2 - sceneRect.top) /
        sceneRect.height * 100;
      const spriteWidth = spriteRect.width / sceneRect.width * 100;
      const bubbleRect = corridorSpeakingBubble.getBoundingClientRect();
      const bubbleWidth = bubbleRect.width / sceneRect.width * 100;
      corridorSpeakingBubble.style.left =
        (corridorBubbleYielding
          ? centerX + 2.5 - bubbleWidth / 2
          : centerX + 4 - spriteWidth * .27) + '%';
      corridorSpeakingBubble.style.top =
        (centerY + (corridorBubbleYielding ? -12 : -7.5)) + '%';
    };
    const startFloorElevenExit = () => {
      if (floorElevenExit.active || floorElevenExit.done) return;
      floorElevenExit.active = true;
      floorElevenExit.startedAt = corridorRitualSeconds() * 1000;
      floorElevenExit.oldManFloor = 11;
      floorElevenExit.elevatorFloor = 11;
      if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
      window.dispatchEvent(new CustomEvent('game:floor-eleven-exit-start'));
    };
    const syncFloorElevenExit = () => {
      if (!floorElevenExit.active) return;
      const cfg = floorElevenExitConfig;
      const meeting = oldManConfig.floorElevenMeeting || {};
      const meetingPath = meeting.path || [];
      const oldStartX = oldManConfig.x || 23.44;
      const oldStartY = oldManConfig.y || 58.89;
      const elevatorPath = meetingPath.slice().reverse();
      const returnPath = ritualPath(oldStartX, oldStartY).slice().reverse();
      const elapsedMs =
        corridorRitualSeconds() * 1000 - floorElevenExit.startedAt;
      const onFloorEleven = corridorFloor === 11;
      const onFloorNine = corridorFloor === 9;
      const thugTarget = cfg.thugTarget || { x: 90.8, y: 39.65 };
      const thugSecondTarget =
        cfg.thugSecondTarget || { x: 80.1, y: 74.6 };
      const reappearDelay = cfg.thugReappearDelayMs || 1000;
      const secondDuration = cfg.thugSecondDurationMs || 1500;
      const thugReadyAt = Math.max(
        (cfg.bb1001?.startAtMs || 0) +
          (cfg.bb1001?.durationMs || 1500) +
          reappearDelay +
          secondDuration,
        (cfg.bb1104?.startAtMs || 0) +
          (cfg.bb1104?.durationMs || 1500) +
          reappearDelay +
          secondDuration
      );
      const thugDepartAt = cfg.thugDepartAtMs || thugReadyAt + 200;
      const thugConfigs = [
        ['bb1001', meeting.bb1001, cfg.bb1001 || {}],
        ['bb1104', meeting.bb1104, cfg.bb1104 || {}]
      ];

      thugConfigs.forEach(([key, origin, timing]) => {
        if (!origin) return;
        const interruptionOrigin =
          key === 'bb1001' &&
          floorElevenInterruption.maozi &&
          (floorElevenInterruption.active || floorElevenInterruption.done)
            ? floorElevenInterruption.maozi
            : origin;
        const startAt = timing.startAtMs || 0;
        const duration = timing.durationMs || 1500;
        let xValue = interruptionOrigin.x;
        let yValue = interruptionOrigin.y;
        let visible = onFloorEleven;
        let direction = 'left';
        let horizontalFacing = 'left';
        if (elapsedMs >= startAt) {
          const firstProgress = Math.min(
            1,
            (elapsedMs - startAt) / duration
          );
          if (firstProgress < 1) {
            xValue = interruptionOrigin.x +
              (thugTarget.x - interruptionOrigin.x) * firstProgress;
            yValue = interruptionOrigin.y +
              (thugTarget.y - interruptionOrigin.y) * firstProgress;
            direction = pathDirectionAt(
              [interruptionOrigin, thugTarget],
              firstProgress
            );
            horizontalFacing =
              thugTarget.x >= interruptionOrigin.x ? 'right' : 'left';
          } else {
            const secondStart = startAt + duration + reappearDelay;
            if (elapsedMs < secondStart) {
              xValue = thugTarget.x;
              yValue = thugTarget.y;
              visible = false;
            } else {
              const secondProgress = Math.min(
                1,
                (elapsedMs - secondStart) / secondDuration
              );
              xValue = thugTarget.x +
                (thugSecondTarget.x - thugTarget.x) * secondProgress;
              yValue = thugTarget.y +
                (thugSecondTarget.y - thugTarget.y) * secondProgress;
              direction = pathDirectionAt(
                [thugTarget, thugSecondTarget],
                secondProgress
              );
              horizontalFacing =
                thugSecondTarget.x >= thugTarget.x ? 'right' : 'left';
              if (secondProgress >= 1) {
                visible = elapsedMs <
                  (cfg.thugDepartAtMs || 6400);
              }
            }
          }
        }
        const target = {
          x: xValue,
          y: yValue,
          visible
        };
        floorElevenExit.thugs[key] = target;
        setNpcPosition(
          key === 'bb1001' ? bb1001Element : bb1104Element,
          target,
          direction,
          Object.assign({}, floorElevenThugSprites[key] || {}, {
            facingDirection: horizontalFacing
          }),
          key === 'bb1001' ? bb1001NameElement : bb1104NameElement
        );
      });
      const bothThugsGone =
        floorElevenExit.thugs.bb1001 &&
        floorElevenExit.thugs.bb1104 &&
        !floorElevenExit.thugs.bb1001.visible &&
        !floorElevenExit.thugs.bb1104.visible;
      const thugsDeparted =
        bothThugsGone && elapsedMs >= thugDepartAt;
      if (thugsDeparted && floorElevenInterruption.lockUntilThugsGone) {
        floorElevenInterruption.lockUntilThugsGone = false;
        floorElevenInterruption.movementBlocked = false;
        floorElevenInterruption.active = false;
        floorElevenInterruption.done = true;
        doorLocked = false;
        keys.clear();
      }
      if (thugsDeparted) {
        startFloorElevenAfterExit();
      }

      const oldCfg = cfg.oldMan || {};
      const oldStartAt = oldCfg.startAtMs ?? 0;
      const walkToElevatorMs = oldCfg.walkToElevatorMs || 3200;
      const boardAt = oldCfg.boardAtMs || oldStartAt + walkToElevatorMs;
      const departAt = oldCfg.elevatorDepartAtMs || boardAt + 200;
      const exitFloor = cfg.elevatorTargetFloor || 1;
      const floorTravelMs = elevatorConfig.floorTravelMs ||
        ritualConfig.floorTravelMs || 1000;
      const firstStopAt = departAt + 2 * floorTravelMs;
      const returnStartAt = Math.max(firstStopAt, thugReadyAt);
      const returnEndAt = returnStartAt + 2 * floorTravelMs;
      const secondDepartAt = cfg.thugDepartAtMs ||
        returnEndAt + 200;
      const arriveAt = secondDepartAt +
        Math.abs(11 - exitFloor) * floorTravelMs;
      if (elapsedMs >= firstStopAt) {
        floorElevenExit.oldManFloor = 9;
      }
      if (elapsedMs >= arriveAt) {
        Object.keys(floorElevenExit.thugs).forEach((key) => {
          floorElevenExit.thugs[key].floor = exitFloor;
        });
      }
      let oldTarget = null;
      let oldDirection = 'down';
      if (elapsedMs < oldStartAt) {
        if (onFloorEleven && elevatorPath.length) {
          oldTarget = {
            x: elevatorPath[0].x,
            y: elevatorPath[0].y,
            visible: true
          };
        }
      } else if (elapsedMs < boardAt) {
        const progress = Math.min(
          1,
          (elapsedMs - oldStartAt) / Math.max(1, walkToElevatorMs)
        );
        const point = elevatorPath.length
          ? pointOnPath(elevatorPath, progress)
          : { x: oldStartX, y: oldStartY };
        oldTarget = { x: point.x, y: point.y, visible: onFloorEleven };
        oldDirection = elevatorPath.length
          ? pathDirectionAt(elevatorPath, progress)
          : 'down';
      }
      if (oldTarget) {
        ritualState.oldMan.x = oldTarget.x;
        ritualState.oldMan.y = oldTarget.y;
        ritualState.oldMan.visible = oldTarget.visible;
        setNpcPosition(
          oldManElement,
          oldTarget,
          oldDirection,
          oldManConfig.sprites || {},
          oldManNameElement
        );
      } else {
        ritualState.oldMan.visible = false;
        setNpcPosition(
          oldManElement,
          { x: oldStartX, y: oldStartY, visible: false },
          'left',
          oldManConfig.sprites || {},
          oldManNameElement
        );
      }

      if (elapsedMs >= departAt) {
        let currentExitFloor = 11;
        if (elapsedMs < firstStopAt) {
          const progress = Math.min(
            1,
            (elapsedMs - departAt) / Math.max(1, firstStopAt - departAt)
          );
          currentExitFloor = 11 - progress * 2;
        } else if (elapsedMs < returnStartAt) {
          currentExitFloor = 9;
        } else if (elapsedMs < returnEndAt) {
          const progress = Math.min(
            1,
            (elapsedMs - returnStartAt) /
              Math.max(1, returnEndAt - returnStartAt)
          );
          currentExitFloor = 9 + progress * 2;
        } else if (elapsedMs < secondDepartAt) {
          currentExitFloor = 11;
        } else if (elapsedMs < arriveAt) {
          const progress = Math.min(
            1,
            (elapsedMs - secondDepartAt) / Math.max(1, arriveAt - secondDepartAt)
          );
          currentExitFloor = 11 - progress * (11 - exitFloor);
        } else {
          currentExitFloor = exitFloor;
        }
        floorElevenExit.elevatorFloor = currentExitFloor;
        ritualState.elevator.floor = Math.round(currentExitFloor);
        ritualState.elevator.atCurrentFloor =
          Math.abs(currentExitFloor - corridorFloor) < .001;
        ritualState.elevator.accessible =
          ritualState.elevator.atCurrentFloor;
        if (elevatorDisplay && elevatorFloor) {
          elevatorDisplay.hidden = ritualState.elevator.atCurrentFloor;
          const displayFloor = String(Math.round(currentExitFloor));
          if (displayFloor !== lastElevatorFloor) {
            elevatorFloor.textContent = displayFloor;
            lastElevatorFloor = displayFloor;
          }
        }
      }

      if (elapsedMs >= arriveAt &&
          elapsedMs >= returnEndAt &&
          !floorElevenExit.done) {
        floorElevenExit.active = false;
        floorElevenExit.done = true;
        startIronheadArrival();
        window.dispatchEvent(new CustomEvent('game:floor-eleven-exit-complete'));
      }
    };
    const startIronheadArrival = (skipReturn = false) => {
      if (ironheadArrivalState.active || ironheadArrivalState.done) return;
      const startFloor = ironheadArrivalConfig.startFloor ||
        floorElevenExitConfig.elevatorTargetFloor || 1;
      const floorTravelMs = elevatorConfig.floorTravelMs ||
        ritualConfig.floorTravelMs || 1000;
      const skippedReturnMs = skipReturn
        ? (ironheadArrivalConfig.returnDelayMs || 0) +
          Math.abs(11 - startFloor) * floorTravelMs
        : 0;
      const clockNow = corridorRitualClock.started
        ? corridorRitualSeconds() * 1000
        : performance.now() - ironheadArrivalState.pausedMs;
      ironheadArrivalState.active = true;
      ironheadArrivalState.pausedAt = null;
      ironheadArrivalState.startedAt = clockNow - skippedReturnMs;
      ironheadArrivalState.phase = 'returning';
      ironheadArrivalState.floor = startFloor;
      if (corridorIronhead) corridorIronhead.hidden = true;
      if (corridorIronheadName) corridorIronheadName.hidden = true;
      if (elevatorDisplay && elevatorFloor) {
        elevatorDisplay.hidden = false;
        elevatorFloor.textContent = String(startFloor);
        lastElevatorFloor = String(startFloor);
      }
      window.dispatchEvent(new CustomEvent('game:ironhead-arrival-start'));
    };
    window.addEventListener('game:debug-start-ironhead-arrival', () => {
      startIronheadArrival(true);
    });
    const syncIronheadArrival = () => {
      if (!ironheadArrivalState.active || !corridorIronhead) return;
      const cfg = ironheadArrivalConfig;
      if (doorLocked) {
        if (!corridorRitualClock.started &&
            ironheadArrivalState.pausedAt === null) {
          ironheadArrivalState.pausedAt = performance.now();
        }
        return;
      }
      if (!corridorRitualClock.started) {
        if (ironheadArrivalState.pausedAt !== null) {
          ironheadArrivalState.pausedMs +=
            performance.now() - ironheadArrivalState.pausedAt;
          ironheadArrivalState.pausedAt = null;
        }
      }
      const clockNow = corridorRitualClock.started
        ? corridorRitualSeconds() * 1000
        : performance.now() - ironheadArrivalState.pausedMs;
      const elapsedMs = clockNow - ironheadArrivalState.startedAt;
      const startFloor = cfg.startFloor ||
        floorElevenExitConfig.elevatorTargetFloor || 1;
      const delayMs = cfg.returnDelayMs || 0;
      const floorTravelMs = elevatorConfig.floorTravelMs ||
        ritualConfig.floorTravelMs || 1000;
      const returnStartedAt = delayMs;
      const returnDuration =
        Math.abs(11 - startFloor) * floorTravelMs;
      const walkingStartedAt = returnStartedAt + returnDuration;

      if (elapsedMs < walkingStartedAt) {
        const progress = Math.min(
          1,
          Math.max(0, elapsedMs - returnStartedAt) /
            Math.max(1, returnDuration)
        );
        const floor = startFloor + (11 - startFloor) * progress;
        ironheadArrivalState.floor = floor;
        ritualState.elevator.floor = Math.round(floor);
        ritualState.elevator.atCurrentFloor = false;
        ritualState.elevator.accessible = false;
        if (elevatorDisplay && elevatorFloor) {
          elevatorDisplay.hidden = false;
          const displayFloor = String(Math.round(floor));
          if (displayFloor !== lastElevatorFloor) {
            elevatorFloor.textContent = displayFloor;
            lastElevatorFloor = displayFloor;
          }
        }
        corridorIronhead.hidden = true;
        if (corridorIronheadName) corridorIronheadName.hidden = true;
        return;
      }

      const walkProgress = Math.min(
        1,
        (elapsedMs - walkingStartedAt) /
          Math.max(1, cfg.walkMs || 2400)
      );
      const walkPath = cfg.walkPath || [
        cfg.elevatorExit || { x: 80.1, y: 74.6 },
        cfg.doorTarget || { x: 90.8, y: 39.65 }
      ];
      const point = pointOnPath(walkPath, walkProgress);
      const x = point.x;
      const y = point.y;
      const direction = pathDirectionAt(walkPath, walkProgress);
      ironheadArrivalState.phase = 'walking';
      ironheadArrivalState.floor = 11;
      ironheadArrivalState.x = x;
      ironheadArrivalState.y = y;
      ironheadArrivalState.visible = walkProgress < 1;
      ritualState.elevator.floor = 11;
      ritualState.elevator.atCurrentFloor = true;
      ritualState.elevator.accessible = false;
      if (elevatorDisplay) elevatorDisplay.hidden = true;
      setNpcPosition(
        corridorIronhead,
        { x: x, y: y, visible: walkProgress < 1 },
        direction,
        cfg.sprites || {},
        corridorIronheadName
      );

      if (walkProgress >= 1) {
        ironheadArrivalState.active = false;
        ironheadArrivalState.done = true;
        ironheadArrivalState.pausedAt = null;
        ironheadArrivalState.phase = 'done';
        window.dispatchEvent(new CustomEvent(
          'game:ironhead-arrival-complete'
        ));
      }
    };
    const floorElevenLineStartMs = (targetIndex) => {
      const lines = floorElevenConversationConfig.lines || [];
      const charDelay = floorElevenConversationConfig.charDelayMs || 55;
      const lineHold = floorElevenConversationConfig.lineHoldMs || 900;
      let offset = 0;
      for (let index = 0; index < targetIndex; index += 1) {
        offset += Math.max(
          1800,
          Array.from(lines[index].text || '').length * charDelay + lineHold
        );
      }
      return offset;
    };
    const animateInterruptionPosition = (durationMs, update) =>
      new Promise((resolve) => {
        const startedAt = performance.now();
        const tick = () => {
          const progress = Math.min(
            1,
            (performance.now() - startedAt) / Math.max(1, durationMs)
          );
          const eased = progress < .5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 2) / 2;
          update(eased, progress);
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(tick);
      });
    const shakeCorridorElement = (element, durationMs) => {
      if (!element) return Promise.resolve();
      const left = parseFloat(element.style.left) || 0;
      const top = parseFloat(element.style.top) || 0;
      const animation = element.animate([
        { left: left + '%', top: top + '%' },
        { left: (left - .38) + '%', top: (top + .18) + '%', offset: .2 },
        { left: (left + .38) + '%', top: (top - .18) + '%', offset: .42 },
        { left: (left - .25) + '%', top: (top + .12) + '%', offset: .64 },
        { left: left + '%', top: top + '%' }
      ], {
        duration: durationMs,
        easing: 'ease-in-out'
      });
      return animation.finished.catch(() => {});
    };
    const syncFloorElevenInterruption = () => {
      if (!floorElevenInterruption.active) return;
      const state = floorElevenInterruption;
      if (!floorElevenExit.active && !floorElevenExit.done && state.maozi) {
        setNpcPosition(
          bb1001Element,
          {
            x: state.maozi.x,
            y: state.maozi.y,
            visible: state.maozi.visible
          },
          state.maozi.direction || 'right',
          floorElevenThugSprites.bb1001 || {},
          bb1001NameElement
        );
      }
      if (state.k && beggarKElement && elevenBeggarElement) {
        const kSize = state.kStanding ? 17 : 13.5;
        beggarKElement.src = state.k.src;
        beggarKElement.style.left = state.k.x + '%';
        beggarKElement.style.top = state.k.y + '%';
        beggarKElement.style.width = kSize + '%';
        beggarKElement.style.height = kSize + '%';
        beggarKElement.style.transform = 'translate(-50%, -50%)';
        elevenBeggarElement.hidden = false;
        if (beggarNameElement) {
          beggarNameElement.hidden = false;
          positionNameAtSpriteCenter(
            beggarNameElement,
            beggarKElement,
            0,
            state.kStanding ? 0 : .1,
            state.kStanding ? 0 : 17
          );
        }
      }
      if (state.player) {
        x = state.player.x;
        y = state.player.y;
        person.style.left = x + '%';
        person.style.top = y + '%';
        if (state.playerDown) {
          person.style.transformOrigin = '50% 90%';
          person.src = 'assets/P_lie.png';
          person.style.transform =
            'translate(-50%, -50%) rotate(' +
            (state.playerFallAngle || 0) +
            'deg)';
        } else {
          person.style.transformOrigin = '50% 50%';
          person.src = state.kStanding ? 'assets/P.png' : 'assets/P_lie.png';
          person.style.transform = 'translate(-50%, -50%)';
        }
      }
    };
    const showFloorElevenInterruptionSupplement = async () => {
      const cfg = floorElevenInterruptionConfig;
      const lines = cfg.supplementLines || [];
      const charDelay = cfg.supplementCharDelayMs || 55;
      const holdMs = cfg.supplementHoldMs || 650;
      floorElevenInterruption.supplementActive = true;
      if (overheard) overheard.hidden = false;
      for (const line of lines) {
        const chars = Array.from(line.text || '');
        const name = characterDisplayName(line.speakerId) + '：';
        if (overheardName) overheardName.textContent = name;
        if (overheardText) overheardText.textContent = '';
        if (corridorSpeakingBubble) {
          const speaker = line.speakerId === 'bb1001' &&
            floorElevenInterruption.maozi
            ? floorElevenInterruption.maozi
            : floorElevenSpeakerPosition(line.speakerId);
          const speakerElement = floorElevenSpeakerElement(line.speakerId);
          positionCorridorSpeakingBubble(speaker, speakerElement, false);
        }
        for (let index = 1; index <= chars.length; index += 1) {
          if (overheardText) {
            overheardText.textContent = chars.slice(0, index).join('');
          }
          await new Promise((resolve) => setTimeout(resolve, charDelay));
        }
        await new Promise((resolve) => setTimeout(resolve, holdMs));
      }
      if (overheard) overheard.hidden = true;
      if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
      floorElevenInterruption.supplementActive = false;
    };
    const resumeFloorElevenOverheardAfterInterruption = () => {
      const lines = floorElevenConversationConfig.lines || [];
      const targetText =
        floorElevenInterruptionConfig.skipToText ||
        '对了，虽然你没有亲戚，可怜的小偷，但你还有个朋友！';
      const targetIndex = lines.findIndex(
        (line) => String(line.text || '').startsWith(targetText)
      );
      const resumeIndex = floorElevenInterruption.resumeLineIndex;
      let resumeElapsed = floorElevenInterruption.resumeElapsedMs;
      if (targetIndex >= 0 && (resumeIndex < 0 || resumeIndex < targetIndex)) {
        resumeElapsed = floorElevenLineStartMs(targetIndex);
      }
      const now = corridorRitualSeconds() * 1000;
      floorElevenOverheard.active = true;
      floorElevenOverheard.done = false;
      floorElevenOverheard.startedAt = now - resumeElapsed;
      floorElevenOverheard.lineIndex = -1;
      floorElevenOverheard.charCount = -1;
      lastOverheardLine = -1;
      lastOverheardChars = -1;
      floorElevenInterruption.overheardResumed = true;
      resumeCorridorRitual();
      updateCorridorDoorHighlight();
      window.dispatchEvent(new CustomEvent(
        'game:floor-eleven-interruption-complete'
      ));
    };
    const startFloorElevenInterruption = async () => {
      if (floorElevenInterruption.active || floorElevenInterruption.done) {
        resumeCorridorRitual();
        return;
      }
      const meeting = oldManConfig.floorElevenMeeting || {};
      const maoziOrigin = {
        x: (meeting.bb1001 && meeting.bb1001.x) || 88.3,
        y: (meeting.bb1001 && meeting.bb1001.y) || 51.89
      };
      const playerOrigin = { x, y };
      const kOrigin = {
        x: (beggarConfig.k && beggarConfig.k.left) || 56.2,
        y: (beggarConfig.k && beggarConfig.k.top) || 42.2
      };
      const side = Math.sign(maoziOrigin.x - playerOrigin.x) || 1;
      const contact = {
        x: playerOrigin.x + side * 4.2,
        y: playerOrigin.y
      };
      const kCollision = {
        x: contact.x - side * 3.1,
        y: contact.y
      };
      floorElevenInterruption.active = true;
      floorElevenInterruption.done = false;
      floorElevenInterruption.startedAt = performance.now();
      floorElevenInterruption.lockUntilThugsGone = true;
      floorElevenInterruption.movementBlocked = false;
      floorElevenInterruption.overheardResumed = false;
      floorElevenInterruption.playerDown = false;
      floorElevenInterruption.kStanding = true;
      floorElevenInterruption.kFacing = 'front';
      floorElevenInterruption.playerFallAngle = 0;
      floorElevenInterruption.maozi = {
        ...maoziOrigin,
        direction: side < 0 ? 'right' : 'left',
        visible: true
      };
      floorElevenInterruption.k = {
        ...kOrigin,
        src: 'assets/K.png',
        visible: true
      };
      floorElevenInterruption.player = {
        ...playerOrigin,
        visible: true
      };
      doorLocked = true;
      keys.clear();
      pauseCorridorRitual();
      if (doorBubble) doorBubble.hidden = true;
      if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
      window.dispatchEvent(new CustomEvent('game:floor-eleven-interruption-start'));

      await animateInterruptionPosition(
        floorElevenInterruptionConfig.approachMs || 900,
        (amount) => {
          floorElevenInterruption.maozi.x =
            maoziOrigin.x + (contact.x - maoziOrigin.x) * amount;
          floorElevenInterruption.maozi.y =
            maoziOrigin.y + (contact.y - maoziOrigin.y) * amount;
        }
      );
      floorElevenInterruption.maozi.x = contact.x;
      floorElevenInterruption.maozi.y = contact.y;
      const shakeMs = floorElevenInterruptionConfig.shakeMs || 240;
      const kDash = animateInterruptionPosition(
        floorElevenInterruptionConfig.kDashMs || 900,
        (amount) => {
          floorElevenInterruption.k.x =
            kOrigin.x + (kCollision.x - kOrigin.x) * amount;
          floorElevenInterruption.k.y =
            kOrigin.y + (kCollision.y - kOrigin.y) * amount;
        }
      );
      await Promise.all([
        shakeCorridorElement(bb1001Element, shakeMs),
        shakeCorridorElement(person, shakeMs)
      ]);
      floorElevenInterruption.playerDown = true;
      const fallAnimation = animateInterruptionPosition(
        floorElevenInterruptionConfig.fallMs || 340,
        (amount) => {
          floorElevenInterruption.playerFallAngle = 82 * amount;
        }
      );
      await Promise.all([fallAnimation, kDash]);
      await Promise.all([
        shakeCorridorElement(beggarKElement, shakeMs),
        shakeCorridorElement(bb1001Element, shakeMs)
      ]);

      const retreatTarget =
        floorElevenInterruptionConfig.retreatTarget || {
          x: playerOrigin.x - side * 2.4,
          y: playerOrigin.y
        };
      const playerRetreatDesired = {
        x: retreatTarget.x,
        y: retreatTarget.y
      };
      const playerRetreat = canStandAt(
        playerRetreatDesired.x,
        playerRetreatDesired.y
      )
        ? playerRetreatDesired
        : playerOrigin;
      const retreatDx = playerRetreat.x - playerOrigin.x;
      const retreatDy = playerRetreat.y - playerOrigin.y;
      const maoziRetreat = {
        x: Math.max(5.3, Math.min(94, contact.x + side * 2.2)),
        y: contact.y
      };
      const kRetreat = {
        x: Math.max(5.3, Math.min(94, kCollision.x + retreatDx)),
        y: Math.max(31, Math.min(83, kCollision.y + retreatDy))
      };
      floorElevenInterruption.playerDown = false;
      floorElevenInterruption.movementBlocked = true;
      floorElevenInterruption.maozi.direction = 'left';
      floorElevenInterruption.kFacing = 'right';
      await animateInterruptionPosition(
        floorElevenInterruptionConfig.retreatMs || 320,
        (amount) => {
          floorElevenInterruption.maozi.x =
            contact.x + (maoziRetreat.x - contact.x) * amount;
          floorElevenInterruption.maozi.y =
            contact.y + (maoziRetreat.y - contact.y) * amount;
          floorElevenInterruption.player.x =
            playerOrigin.x + retreatDx * amount;
          floorElevenInterruption.player.y =
            playerOrigin.y + retreatDy * amount;
          floorElevenInterruption.k.x =
            kCollision.x + (kRetreat.x - kCollision.x) * amount;
          floorElevenInterruption.k.y =
            kCollision.y + (kRetreat.y - kCollision.y) * amount;
        }
      );
      floorElevenInterruption.playerFallAngle = 0;
      await showFloorElevenInterruptionSupplement();
      resumeFloorElevenOverheardAfterInterruption();
    };
    const animateFloorElevenStep = (speakerId) => {
      const offset = floorElevenStepOffsets[speakerId];
      if (!offset) return;
      const cfg = floorElevenConversationConfig;
      const distance = cfg.stepDistance || 2.2;
      const outMs = cfg.stepOutMs || 180;
      const holdMs = cfg.stepHoldMs || 650;
      const backMs = cfg.stepBackMs || 180;
      const totalMs = outMs + holdMs + backMs;
      const direction = speakerId === 'bb905' ? 1 : -1;
      const startedAt = performance.now();
      const tick = () => {
        const elapsed = performance.now() - startedAt;
        let amount = 1;
        if (elapsed < outMs) {
          amount = elapsed / outMs;
        } else if (elapsed < outMs + holdMs) {
          amount = 1;
        } else if (elapsed < totalMs) {
          amount = 1 - (elapsed - outMs - holdMs) / backMs;
        } else {
          offset.x = 0;
          return;
        }
        offset.x = direction * distance * amount;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const startFloorElevenOverheard = () => {
      if (floorElevenOverheard.active || floorElevenOverheard.done) return;
      floorElevenOverheard.active = true;
      floorElevenOverheard.startedAt = corridorRitualSeconds() * 1000;
      floorElevenOverheard.lineIndex = -1;
      floorElevenOverheard.charCount = -1;
      lastOverheardLine = -1;
      lastOverheardChars = -1;
      window.dispatchEvent(new CustomEvent('game:floor-eleven-dialogue-open'));
    };
    const syncFloorElevenOverheard = () => {
      if (!overheard || !overheardName || !overheardText) return;
      const lines = floorElevenConversationConfig.lines || [];
      const charDelay = floorElevenConversationConfig.charDelayMs || 55;
      const lineHold = floorElevenConversationConfig.lineHoldMs || 900;
      const elapsedMs = corridorRitualSeconds() * 1000 -
        floorElevenOverheard.startedAt;
      let offset = 0;
      let activeIndex = -1;
      for (let index = 0; index < lines.length; index += 1) {
        const duration = Math.max(
          1800,
          Array.from(lines[index].text || '').length * charDelay + lineHold
        );
        const lineEnd = offset + duration;
        if (lines[index].text === '（写字声）' &&
            elapsedMs >= lineEnd &&
            !floorElevenWritingSteps.has(index)) {
          floorElevenWritingSteps.add(index);
          animateFloorElevenStep(lines[index].speakerId);
        }
        if (elapsedMs < lineEnd) {
          activeIndex = index;
          break;
        }
        offset = lineEnd;
      }
      if (activeIndex < 0) {
        floorElevenOverheard.active = false;
        floorElevenOverheard.done = true;
        startFloorElevenExit();
        overheard.hidden = true;
        if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
        window.dispatchEvent(new CustomEvent('game:floor-eleven-dialogue-close'));
        return;
      }
      const occupied =
        (doorLocked && !floorElevenInterruption.overheardResumed) ||
        corridorInvestigationOpen ||
        (npcChoice && !npcChoice.hidden) ||
        (doorChoice && !doorChoice.hidden) ||
        (stairChoice && !stairChoice.hidden);
      if (occupied) {
        overheard.hidden = true;
        if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
        return;
      }
      const line = lines[activeIndex];
      const chars = Array.from(line.text || '');
      const charCount = Math.min(
        chars.length,
        Math.max(1, Math.floor((elapsedMs - offset) / charDelay) + 1)
      );
      if (floorElevenOverheard.lineIndex !== activeIndex) {
        floorElevenOverheard.lineIndex = activeIndex;
        floorElevenOverheard.charCount = -1;
      }
      if (floorElevenOverheard.charCount !== charCount) {
        floorElevenOverheard.charCount = charCount;
        overheardName.textContent =
          characterDisplayName(line.speakerId) + '：';
        overheardText.textContent = chars.slice(0, charCount).join('');
      }
      overheard.hidden = false;
      if (corridorSpeakingBubble) {
        const speaker = floorElevenSpeakerPosition(line.speakerId);
        const speakerElement = floorElevenSpeakerElement(line.speakerId);
        const eBubbleVisible = doorBubble && !doorBubble.hidden;
        const sameTarget = eBubbleVisible &&
          activeNpc &&
          (activeNpc.key === line.speakerId ||
           (activeNpc.key === 'oldMan' && line.speakerId === 'bb905'));
        if (!positionCorridorSpeakingBubble(
          speaker,
          speakerElement,
          sameTarget
        )) {
          return;
        }
      }
    };
    const syncCorridorOverheard = (elapsedMs, started) => {
      if (!overheard || !overheardName || !overheardText) return;
      if (floorElevenInterruption.supplementActive) return;
      if (instantOverheard.active) {
        overheardName.textContent = instantOverheard.name;
        overheardText.textContent = instantOverheard.text;
        overheard.hidden = false;
        if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
        return;
      }
      if (floorElevenExit.active || floorElevenExit.done) {
        overheard.hidden = true;
        if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
        return;
      }
      const occupied = doorLocked ||
        corridorInvestigationOpen ||
        (npcChoice && !npcChoice.hidden) ||
        (doorChoice && !doorChoice.hidden);
      if (floorElevenOverheard.active) {
        syncFloorElevenOverheard();
        return;
      }
      const lines = overheardConfig.lines || [];
      if (!started || occupied || !lines.length) {
        overheard.hidden = true;
        if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
        return;
      }
      let lineStart = 0;
      let activeIndex = -1;
      let activeLine = null;
      for (let index = 0; index < lines.length; index += 1) {
        const duration = lines[index].durationMs || 0;
        if (elapsedMs < lineStart + duration) {
          activeIndex = index;
          activeLine = lines[index];
          break;
        }
        lineStart += duration;
      }
      if (!activeLine) {
        overheard.hidden = true;
        if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
        return;
      }
      const chars = Array.from(activeLine.text || '');
      const charDelay = overheardConfig.charDelayMs || 55;
      const visibleCount = Math.min(
        chars.length,
        Math.max(1, Math.floor((elapsedMs - lineStart) / charDelay) + 1)
      );
      if (lastOverheardLine !== activeIndex) {
        overheardName.textContent = activeLine.speaker
          ? activeLine.speaker + '：'
          : '';
        lastOverheardLine = activeIndex;
        lastOverheardChars = -1;
      }
      if (lastOverheardChars !== visibleCount) {
        overheardText.textContent = chars.slice(0, visibleCount).join('');
        lastOverheardChars = visibleCount;
      }
      overheard.hidden = false;
      if (corridorSpeakingBubble) {
        const eBubbleVisible = doorBubble && !doorBubble.hidden;
        const sameTarget = eBubbleVisible &&
          activeNpc &&
          activeNpc.key === 'oldMan';
        if (!ritualState.oldMan.visible) {
          corridorSpeakingBubble.hidden = true;
          activeCorridorSpeakerElement = null;
          corridorBubbleYielding = false;
        } else {
          positionCorridorSpeakingBubble(
            ritualState.oldMan,
            oldManElement,
            sameTarget
          );
        }
      }
    };
    const hideInstantOverheard = (notifyComplete = false) => {
      const onComplete = instantOverheard.onComplete;
      const resumeOnHide = instantOverheard.resumeOnHide;
      instantOverheard.active = false;
      instantOverheard.name = '';
      instantOverheard.text = '';
      instantOverheard.onComplete = null;
      instantOverheard.resumeOnHide = false;
      if (instantOverheard.timer) {
        clearTimeout(instantOverheard.timer);
        instantOverheard.timer = null;
      }
      if (notifyComplete && onComplete) onComplete();
      if (resumeOnHide) resumeCorridorRitual();
    };
    const showInstantOverheard = (name, text, durationMs, onComplete = null) => {
      hideInstantOverheard();
      instantOverheard.active = true;
      instantOverheard.name = name;
      instantOverheard.text = text;
      instantOverheard.onComplete = onComplete;
      instantOverheard.resumeOnHide = corridorRitualClock.pausedAt === null;
      if (instantOverheard.resumeOnHide) pauseCorridorRitual();
      if (overheard && overheardName && overheardText) {
        overheardName.textContent = name;
        overheardText.textContent = text;
        overheard.hidden = false;
      }
      if (corridorSpeakingBubble) corridorSpeakingBubble.hidden = true;
      instantOverheard.timer = setTimeout(() => {
        instantOverheard.timer = null;
        hideInstantOverheard(true);
      }, durationMs);
    };
    const updateCorridorCharacterDepth = () => {
      if (!corridorScene) return;
      const sceneRect = corridorScene.getBoundingClientRect();
      corridorScene.querySelectorAll('[data-room-character]').forEach((character) => {
        if (character.hidden) return;
        const rect = character.getBoundingClientRect();
        character.style.zIndex = String(
          100 + Math.round(rect.bottom - sceneRect.top)
        );
      });
    };
    const syncCorridorRitual = () => {
      const cfg = ritualConfig;
      const elapsedMs = corridorRitualSeconds() * 1000;
      const started = corridorRitualClock.started;
      syncCorridorOverheard(elapsedMs, started);
      const ladyStart = landladyConfig.x || 30.2;
      const ladyY = landladyConfig.y || 58.89;
      const oldStart = oldManConfig.x || 23.44;
      const oldY = oldManConfig.y || 58.89;
      const onFloorNine = corridorFloor === 9;
      const onFloorEleven = corridorFloor === 11;
      const ladyTurnAt = landladyConfig.turnAtMs || 500;
      const ladyArriveAt = landladyConfig.arriveAtMs || 4000;
      const oldStartAt = oldManConfig.startAtMs || 1000;
      const oldArriveAt = oldManConfig.arriveAtMs || 8000;
      const oldBoardAt = oldManConfig.boardAtMs || 16000;
      const oldBoardedAt = oldManConfig.boardedAtMs || 16600;
      const ladyPath = ritualPath(ladyStart, ladyY);
      const oldPath = ritualPath(oldStart, oldY);
      const approach = oldPath[oldPath.length - 1];
      const ladySprites = landladyConfig.sprites || {};
      const oldManSprites = oldManConfig.sprites || {};
      const meeting = oldManConfig.floorElevenMeeting || {};
      if (!doorLocked) forcedNpcDirections.clear();

      ritualState.landlady.visible =
        started && onFloorNine && elapsedMs < ladyArriveAt;
      let ladyDirection = 'left';
      if (ritualState.landlady.visible) {
        const ladyProgress = (elapsedMs - ladyTurnAt) /
          Math.max(1, ladyArriveAt - ladyTurnAt);
        const point = elapsedMs < ladyTurnAt
          ? { x: ladyStart, y: ladyY }
          : pointOnPath(ladyPath, ladyProgress);
        if (elapsedMs >= ladyTurnAt) {
          ladyDirection = pathDirectionAt(ladyPath, ladyProgress);
        }
        ritualState.landlady.x = point.x;
        ritualState.landlady.y = point.y;
      }
      setNpcPosition(landladyElement, ritualState.landlady,
        forcedNpcDirections.get('landlady') || ladyDirection,
        ladySprites, landladyNameElement);

      const floorElevenSceneVisible = started && onFloorEleven;
      const thugsVisible =
        floorElevenSceneVisible &&
        !floorElevenExit.active &&
        !floorElevenExit.done;
      if (meeting.bb1001 && meeting.bb1104) {
        setNpcPosition(
          bb1001Element,
          {
            x: meeting.bb1001.x + floorElevenStepOffsets.bb1001.x,
            y: meeting.bb1001.y,
            visible: thugsVisible
          },
          forcedNpcDirections.get('bb1001') || 'left',
          floorElevenThugSprites.bb1001 || {},
          bb1001NameElement
        );
        setNpcPosition(
          bb1104Element,
          {
            x: meeting.bb1104.x + floorElevenStepOffsets.bb1104.x,
            y: meeting.bb1104.y,
            visible: thugsVisible
          },
          forcedNpcDirections.get('bb1104') || 'left',
          floorElevenThugSprites.bb1104 || {},
          bb1104NameElement
        );
      }
      if (elevenBeggarElement) {
        elevenBeggarElement.hidden = !floorElevenSceneVisible;
        if (beggarPaperElement) {
          beggarPaperElement.hidden = !floorElevenSceneVisible;
        }
        if (beggarKElement) {
          beggarKElement.hidden =
            !floorElevenSceneVisible || floorElevenAfterExit.kGone;
        }
        if (floorElevenSceneVisible &&
            !floorElevenAfterExit.kGone &&
            beggarNameElement) {
          beggarNameElement.textContent = characterDisplayName('K');
          beggarNameElement.hidden = false;
          positionNameAtSpriteCenter(
            beggarNameElement,
            beggarKElement,
            0,
            .1,
            floorElevenInterruption.kStanding ? 0 : 17
          );
          const sceneRect = corridorScene.getBoundingClientRect();
          const kRect = beggarKElement.getBoundingClientRect();
          elevenBeggarElement.style.zIndex = String(
            100 + Math.round(kRect.bottom - sceneRect.top)
          );
        } else if (beggarNameElement) {
          beggarNameElement.hidden = true;
        }
      }

      const topFloor = elevatorConfig.topFloor || 11;
      const reachesTopAt = elevatorConfig.reachesTopAtMs || 18600;
      const meetingPath = meeting.path || [];
      const oldSpeed = pathLength(oldPath) /
        Math.max(.001, (oldArriveAt - oldStartAt) / 1000);
      const meetingDuration = oldSpeed > 0
        ? pathLength(meetingPath) / oldSpeed * 1000
        : 0;
      const onElevenWalk = started &&
        onFloorEleven &&
        elapsedMs >= reachesTopAt &&
        !floorElevenExit.active &&
        !floorElevenExit.done;
      ritualState.oldMan.visible =
        (!floorElevenExit.active &&
         !floorElevenExit.done &&
         started &&
         onFloorNine &&
         elapsedMs < oldBoardedAt) ||
        onElevenWalk;
      let oldManDirection = 'right';
      if (ritualState.oldMan.visible) {
        let point = { x: oldStart, y: oldY };
        if (onElevenWalk && meetingPath.length) {
          const progress = Math.min(
            1,
            (elapsedMs - reachesTopAt) / Math.max(1, meetingDuration)
          );
          point = pointOnPath(meetingPath, progress);
          oldManDirection = progress >= 1
            ? 'right'
            : pathDirectionAt(meetingPath, progress);
        } else if (elapsedMs >= oldBoardAt) {
          point = pointOnPath(
            [
              approach,
              {
                x: ritualRoute.boardX || 80.1,
                y: ritualRoute.boardY || 74.6
              }
            ],
            (elapsedMs - oldBoardAt) / Math.max(1, oldBoardedAt - oldBoardAt)
          );
          oldManDirection = 'down';
        } else if (elapsedMs >= oldStartAt) {
          const oldProgress = (elapsedMs - oldStartAt) /
            Math.max(1, oldArriveAt - oldStartAt);
          point = pointOnPath(oldPath, oldProgress);
          oldManDirection = oldProgress >= 1
            ? 'down'
            : pathDirectionAt(oldPath, oldProgress);
        }
        ritualState.oldMan.x = point.x;
        ritualState.oldMan.y = point.y;
        if (onFloorEleven) {
          ritualState.oldMan.x += floorElevenStepOffsets.bb905.x;
        }
      }
      if (forcedOldManDirection) {
        oldManDirection = forcedOldManDirection;
      }
      setNpcPosition(oldManElement, ritualState.oldMan, oldManDirection,
        oldManSprites, oldManNameElement);

      const floorMs = elevatorConfig.floorTravelMs || cfg.floorTravelMs || 1000;
      const currentFloor = elevatorConfig.currentFloor || 9;
      const bottomFloor = elevatorConfig.bottomFloor || 3;
      const leavesNinthAt = elevatorConfig.leavesNinthAtMs || 4000;
      const reachesBottomAt = elevatorConfig.reachesBottomAtMs || 10000;
      const returnsToNinthAt = elevatorConfig.returnsToNinthAtMs || 16000;
      const leavesNinthForTopAt =
        elevatorConfig.leavesNinthForTopAtMs || 16600;
      let floor = currentFloor;
      if (elapsedMs < leavesNinthAt) {
        floor = currentFloor;
      } else if (elapsedMs < reachesBottomAt) {
        floor = currentFloor - Math.min(
          currentFloor - bottomFloor,
          (elapsedMs - leavesNinthAt) / floorMs
        );
      } else if (elapsedMs < returnsToNinthAt) {
        floor = bottomFloor + Math.min(
          currentFloor - bottomFloor,
          (elapsedMs - reachesBottomAt) / floorMs
        );
      } else if (elapsedMs < leavesNinthForTopAt) {
        floor = currentFloor;
      } else if (elapsedMs < reachesTopAt) {
        floor = currentFloor + Math.min(
          topFloor - currentFloor,
          (elapsedMs - leavesNinthForTopAt) / floorMs
        );
      } else {
        floor = topFloor;
      }
      if (elevatorSummon.requested &&
          elapsedMs >= elevatorSummon.departAt) {
        const fromFloor = elevatorSummon.fromFloor;
        const targetFloor = elevatorSummon.targetFloor;
        const distance = Math.abs(targetFloor - fromFloor);
        const direction = Math.sign(targetFloor - fromFloor);
        if (elapsedMs < elevatorSummon.arriveAt) {
          const traveled = Math.min(
            distance,
            (elapsedMs - elevatorSummon.departAt) / floorMs
          );
          floor = fromFloor + direction * traveled;
        } else {
          floor = targetFloor;
        }
      }
      if (!elevatorEntered &&
          (elevatorRide.moving ||
           elevatorRide.dwellTimer ||
           elevatorRide.requests.size)) {
        floor = elevatorRide.exactFloor;
      }
      const boardingLocked = elapsedMs >= returnsToNinthAt &&
        elapsedMs < oldBoardedAt;
      const atPlayerFloor = Math.abs(floor - corridorFloor) < .001;
      ritualState.elevator.accessible = started &&
        atPlayerFloor &&
        !boardingLocked &&
        corridorServicesUnlocked;
      ritualState.elevator.boardingLocked = started && boardingLocked;
      ritualState.elevator.floor = Math.round(floor);
      ritualState.elevator.atCurrentFloor = atPlayerFloor;

      if (elevatorDisplay && elevatorFloor) {
        const showFloor = started && !atPlayerFloor;
        elevatorDisplay.hidden = !showFloor;
        if (showFloor) {
          const displayFloor = String(Math.round(floor));
          if (displayFloor !== lastElevatorFloor) {
            elevatorFloor.textContent = displayFloor;
            lastElevatorFloor = displayFloor;
          }
        }
      }
      if (floorElevenExit.active) {
        syncFloorElevenExit();
      }
      if (ironheadArrivalState.active) {
        syncIronheadArrival();
      }
      if (floorElevenInterruption.active) {
        syncFloorElevenInterruption();
      }
      updateCorridorCharacterDepth();
      if (onFloorEleven) {
        if (!floorElevenLocked) {
          floorElevenLocked = true;
          elevatorRide.requests.clear();
          elevatorRide.direction = 0;
          updateElevatorRideDisplay();
        }
        floorElevenLocked = true;
        if (started &&
            !corridorScene.hidden &&
            !floorElevenOverheard.active &&
            !floorElevenOverheard.done) {
          startFloorElevenOverheard();
        }
      }
      followCorridorSpeakingBubble();
    };

    const npcSnapshot = (key) => {
      const state = ritualState[key];
      if (!state || !state.visible) return null;
      return {
        key,
        name: key === 'oldMan' ? '905老头' : '301大妈',
        x: state.x,
        y: state.y,
        footY: state.y + halfHeight
      };
    };
    const nearestNpc = (footX, footY) => {
      const radius = ritualConfig.npcInteractionRadius || 9;
      let nearest = null;
      let distance = Infinity;
      const npcs = ['oldMan', 'landlady']
        .map(npcSnapshot)
        .filter(Boolean);
      if (corridorFloor === 11 &&
          elevenBeggarElement &&
          !elevenBeggarElement.hidden &&
          beggarKElement &&
          !beggarKElement.hidden &&
          beggarConfig.k) {
        const activeKPosition = floorElevenInterruption.active &&
          floorElevenInterruption.k
          ? floorElevenInterruption.k
          : null;
        const kX = activeKPosition
          ? activeKPosition.x
          : beggarConfig.k.left;
        const kY = activeKPosition
          ? activeKPosition.y
          : beggarConfig.k.top;
        const kHeight = activeKPosition &&
          floorElevenInterruption.kStanding
          ? 17
          : (beggarConfig.k.height || 13.5);
        npcs.push({
          key: 'K',
          name: characterDisplayName('K'),
          x: kX,
          y: kY,
          footY: kY + kHeight / 2
        });
      }
      if (corridorFloor === 11) {
        const meeting = oldManConfig.floorElevenMeeting || {};
        [
          ['bb1001', bb1001Element, meeting.bb1001],
          ['bb1104', bb1104Element, meeting.bb1104]
        ].forEach(([key, element, position]) => {
          if (!element || element.hidden || !position) return;
          const exitPosition = floorElevenExit.active
            ? floorElevenExit.thugs[key]
            : null;
          const xValue = exitPosition
            ? exitPosition.x
            : position.x + (floorElevenStepOffsets[key]?.x || 0);
          const yValue = exitPosition ? exitPosition.y : position.y;
          npcs.push({
            key,
            name: characterDisplayName(key),
            x: xValue,
            y: yValue,
            footY: yValue + halfHeight
          });
        });
      }
      if (corridorFloor === 11 &&
          ironheadArrivalState.active &&
          ironheadArrivalState.visible &&
          corridorIronhead &&
          !corridorIronhead.hidden) {
        npcs.push({
          key: 'ironhead',
          name: characterDisplayName('ironhead'),
          x: ironheadArrivalState.x,
          y: ironheadArrivalState.y,
          footY: ironheadArrivalState.y + halfHeight
        });
      }
      npcs.forEach((npc) => {
        if (!npc) return;
        const currentDistance = Math.hypot(footX - npc.x, footY - npc.footY);
        const npcRadius = npc.key === 'K'
          ? (beggarConfig.interactionRadius || radius)
          : radius;
        if (currentDistance <= npcRadius && currentDistance < distance) {
          nearest = npc;
          distance = currentDistance;
        }
      });
      return { npc: nearest, distance };
    };
    const pointInRect = (xValue, yValue, rect) => (
      xValue >= rect[0] &&
      xValue <= rect[2] &&
      yValue >= rect[1] &&
      yValue <= rect[3]
    );
    const footInElevator = (footX, footY) => (
      pointInRect(footX, footY, elevatorArea)
    );
    const footInElevatorApproach = (footX, footY) => (
      pointInRect(footX, footY, elevatorApproachArea)
    );
    let lastElevatorBounceAt = 0;
    const bounceFromElevator = () => {
      const now = performance.now();
      if (now - lastElevatorBounceAt < 260) return;
      lastElevatorBounceAt = now;
      const clearance = .2;
      const candidates = [
        { x, y: elevatorArea[1] - halfHeight - clearance },
        { x: elevatorArea[0] - clearance, y },
        { x: elevatorArea[2] + clearance, y }
      ].filter((point) => canStandAt(point.x, point.y));
      const destination = candidates[0] || {
        x,
        y: elevatorArea[1] - halfHeight - clearance
      };
      x = destination.x;
      y = destination.y;
      person.style.left = x + '%';
      person.style.top = y + '%';
      keys.clear();
      person.classList.remove('is-elevator-bounced');
      void person.offsetWidth;
      person.classList.add('is-elevator-bounced');
      setTimeout(() => {
        person.classList.remove('is-elevator-bounced');
      }, 340);
    };
    const clearDoorHighlight = (doorId) => {
      if (!doorId) return;
      const element = document.getElementById(doorId);
      if (element) {
        element.classList.remove('door-interactable');
        element.classList.remove('is-touched');
      }
    };
    const updateCorridorDoorHighlight = () => {
      syncCorridorRitual();
      if (doorLocked) {
        doorInteractions.forEach((door) => clearDoorHighlight(door.id));
        if (doorBubble) doorBubble.hidden = true;
        activeDoor = null;
        activeNpc = null;
        activeElevator = false;
        return;
      }
      const footX = x;
      const footY = y + halfHeight;
      let closest = null;
      let closestDistance = Infinity;
      doorInteractions.forEach((door) => {
        if (corridorRitualClock.started && door.id === 'corridor-box-3') {
          return;
        }
        const rect = door.rect;
        const nearX = Math.max(rect[0], Math.min(footX, rect[2]));
        const nearY = Math.max(rect[1], Math.min(footY, rect[3]));
        const distance = Math.hypot(footX - nearX, footY - nearY);
        if (distance <= .9 && distance < closestDistance) {
          closest = door;
          closestDistance = distance;
        }
      });
      const nearbyNpc = nearestNpc(footX, footY);
      const npcIsCloser = nearbyNpc.npc &&
        (!closest || nearbyNpc.distance < closestDistance);
      if (npcIsCloser) {
        clearDoorHighlight(activeDoor ? activeDoor.id : null);
        activeDoor = null;
        activeNpc = nearbyNpc.npc;
        activeElevator = false;
        if (doorBubble) {
          doorBubble.hidden = false;
          doorBubble.style.left = (activeNpc.x + 2.5) + '%';
          doorBubble.style.top = (activeNpc.y - 7.5) + '%';
          doorBubble.style.transform = 'translate(-50%, -50%)';
          doorBubble.alt = '按 E 与' + activeNpc.name + '互动';
        }
        return;
      }
      activeNpc = null;
      if (footInElevatorApproach(footX, footY)) {
        clearDoorHighlight(activeDoor ? activeDoor.id : null);
        activeDoor = null;
        activeElevator = true;
        if (doorBubble) {
          const bubble = elevatorConfig.interactionBubble || {};
          doorBubble.hidden = false;
          doorBubble.style.left = (bubble.left || 79.35) + '%';
          doorBubble.style.top = (bubble.top || 78.2) + '%';
          doorBubble.style.transform =
            bubble.transform || 'translate(-50%, -50%)';
          doorBubble.alt = '按 E 操作电梯';
        }
        return;
      }
      activeElevator = false;
      const previousId = activeDoor ? activeDoor.id : null;
      const nextId = closest ? closest.id : null;
      if (previousId !== nextId) {
        clearDoorHighlight(previousId);
        if (nextId) {
          const current = document.getElementById(nextId);
          if (current) {
            current.classList.add('door-interactable');
            current.classList.add('is-touched');
          }
        }
        activeDoor = closest;
      }
      if (!doorBubble) return;
      if (!activeDoor) {
        doorBubble.hidden = true;
        return;
      }
      doorBubble.hidden = false;
      doorBubble.style.left = activeDoor.bubble.left + '%';
      doorBubble.style.top = activeDoor.bubble.top + '%';
      doorBubble.style.transform = activeDoor.bubble.transform || 'none';
      doorBubble.alt = '按 E 互动';
    };

    const showCorridorDoorMessage = (messageLines, done) => {
      const lines = Array.isArray(messageLines) ? messageLines : [String(messageLines)];
      if (!corridorDialogue || !corridorDialogueText || !lines.length) {
        doorLocked = false;
        if (done) done();
        return;
      }
      const ownsPause = corridorRitualClock.pausedAt === null;
      if (ownsPause) pauseCorridorRitual();
      doorLocked = true;
      keys.clear();
      if (doorBubble) doorBubble.hidden = true;
      if (corridorDialogueName) corridorDialogueName.hidden = true;
      corridorDialogue.hidden = false;
      corridorDialogueText.textContent = '';
      let index = 0;
      let timer = null;
      let completeText = '';
      let completeSegments = [];
      let complete = false;
      const normalizeLine = (line) => {
        if (line && Array.isArray(line.segments)) {
          return {
            name: line.name || '',
            segments: line.segments
          };
        }
        const raw = String(line || '');
        const match = raw.match(/^([^：:]+)[：:]([\s\S]*)$/);
        return {
          name: match ? match[1].trim() : '',
          segments: [{ text: match ? match[2] : raw }]
        };
      };
      const renderText = (count) => {
        corridorDialogueText.textContent = '';
        let remaining = count;
        completeSegments.forEach((segment) => {
          if (remaining <= 0) return;
          const chars = Array.from(segment.text);
          const visible = chars.slice(0, remaining).join('');
          if (!visible) return;
          if (segment.className) {
            const span = document.createElement('span');
            span.className = segment.className;
            span.textContent = visible;
            corridorDialogueText.appendChild(span);
          } else if (segment.warning) {
            const span = document.createElement('span');
            span.className = 'corridor-warning';
            span.textContent = visible;
            corridorDialogueText.appendChild(span);
          } else {
            corridorDialogueText.appendChild(document.createTextNode(visible));
          }
          remaining -= chars.length;
        });
      };
      const finishTyping = () => {
        if (!timer) return;
        clearInterval(timer);
        timer = null;
        renderText(Array.from(completeText).length);
        complete = true;
      };
      const showLine = () => {
        if (timer) clearInterval(timer);
        timer = null;
        complete = false;
        const normalized = normalizeLine(lines[index]);
        completeSegments = normalized.segments;
        completeText = completeSegments.map((segment) => segment.text).join('');
        if (normalized.name && corridorDialogueName) {
          corridorDialogueName.textContent = normalized.name;
          corridorDialogueName.hidden = false;
        } else {
          if (corridorDialogueName) {
            corridorDialogueName.textContent = '';
            corridorDialogueName.hidden = true;
          }
        }
        corridorDialogueText.textContent = '';
        let charIndex = 0;
        const delay = (CFG.dialogue && CFG.dialogue.charDelay) || 38;
        timer = setInterval(() => {
          charIndex += 1;
          renderText(charIndex);
          if (charIndex >= Array.from(completeText).length) finishTyping();
        }, delay);
      };
      const advance = (event) => {
        if (event) event.preventDefault();
        if (timer) {
          finishTyping();
          return;
        }
        if (!complete) return;
        if (index < lines.length - 1) {
          index += 1;
          showLine();
          return;
        }
        corridorDialogue.hidden = true;
        corridorDialogue.removeEventListener('click', advance);
        window.removeEventListener('keydown', onKey);
        doorLocked = false;
        keys.clear();
        if (ownsPause) resumeCorridorRitual();
        updateCorridorDoorHighlight();
        if (done) done();
      };
      const onKey = (event) => {
        if (event.key === ' ' || event.key === 'Enter') advance(event);
      };
      corridorDialogue.addEventListener('click', advance);
      window.addEventListener('keydown', onKey);
      showLine();
    };

    const setAfterExitKPosition = (point) => {
      if (!beggarKElement || !point) return;
      floorElevenAfterExit.k = { x: point.x, y: point.y };
      beggarKElement.style.left = point.x + '%';
      beggarKElement.style.top = point.y + '%';
      if (beggarNameElement && !beggarNameElement.hidden) {
        positionNameAtSpriteCenter(beggarNameElement, beggarKElement);
      }
    };

    const setAfterExitKFacing = (dx, dy) => {
      if (!beggarKElement) return;
      const sprites = floorElevenAfterExitConfig.sprites || {};
      let src = sprites.front || 'assets/K.png';
      let flip = false;
      if (Math.abs(dx) >= Math.abs(dy) && Math.abs(dx) > 0.001) {
        src = sprites.side || src;
        flip = dx > 0 && (sprites.sideFacing || 'left') === 'left';
      } else if (dy < 0) {
        src = sprites.back || src;
      }
      beggarKElement.src = src;
      beggarKElement.style.transform =
        'translate(-50%, -50%)' + (flip ? ' scaleX(-1)' : '');
    };

    const standKForAfterExit = async () => {
      if (!beggarKElement || floorElevenInterruption.kStanding) {
        floorElevenAfterExit.kStanding =
          floorElevenInterruption.kStanding;
        return;
      }
      const cfg = floorElevenAfterExitConfig;
      beggarKElement.src =
        (cfg.sprites && cfg.sprites.front) || 'assets/K.png';
      beggarKElement.style.transform = 'translate(-50%, -50%)';
      const animation = beggarKElement.animate([
        { width: '13.5%', height: '13.5%' },
        { width: '17%', height: '17%' }
      ], {
        duration: cfg.standMs || 350,
        easing: 'ease-out',
        fill: 'both'
      });
      await new Promise((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          animation.cancel();
          resolve();
        };
        animation.finished.catch(() => {}).then(finish);
        setTimeout(finish, (cfg.standMs || 350) + 80);
      });
      beggarKElement.style.width = '17%';
      beggarKElement.style.height = '17%';
      floorElevenInterruption.kStanding = true;
      floorElevenAfterExit.kStanding = true;
    };

    const shiftStandingKLeftForDialogue = () => {
      if (!floorElevenAfterExit.kStanding ||
          !beggarKElement ||
          !person ||
          beggarKElement.hidden) {
        return Promise.resolve();
      }
      const kRect = beggarKElement.getBoundingClientRect();
      const playerRect = person.getBoundingClientRect();
      const overlapWidth =
        Math.min(kRect.right, playerRect.right) -
        Math.max(kRect.left, playerRect.left);
      const overlapHeight =
        Math.min(kRect.bottom, playerRect.bottom) -
        Math.max(kRect.top, playerRect.top);
      const overlaps =
        overlapWidth > Math.min(kRect.width, playerRect.width) * .2 &&
        overlapHeight > Math.min(kRect.height, playerRect.height) * .2;
      if (!overlaps) return Promise.resolve();

      const cfg = floorElevenAfterExitConfig;
      const start = {
        x: parseFloat(beggarKElement.style.left) || floorElevenAfterExit.k.x,
        y: parseFloat(beggarKElement.style.top) || floorElevenAfterExit.k.y
      };
      const target = {
        x: Math.max(5.3, start.x - (cfg.dialogueStepX || 2.2)),
        y: start.y
      };
      setAfterExitKFacing(target.x - start.x, 0);
      const duration = cfg.dialogueStepMs || 320;
      const startedAt = performance.now();
      return new Promise((resolve) => {
        const tick = () => {
          const progress = Math.min(
            1,
            (performance.now() - startedAt) / Math.max(1, duration)
          );
          setAfterExitKPosition({
            x: start.x + (target.x - start.x) * progress,
            y: start.y
          });
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            beggarKElement.src =
              (cfg.sprites && cfg.sprites.front) || 'assets/K.png';
            beggarKElement.style.transform = 'translate(-50%, -50%)';
            if (floorElevenInterruption.k) {
              floorElevenInterruption.k.x = target.x;
              floorElevenInterruption.k.y = target.y;
            }
            resolve();
          }
        };
        requestAnimationFrame(tick);
      });
    };

    const walkKTo1104 = () => {
      if (!beggarKElement) return Promise.resolve();
      const cfg = floorElevenAfterExitConfig;
      const start = floorElevenAfterExit.k || {
        x: parseFloat(beggarKElement.style.left) || 56.2,
        y: parseFloat(beggarKElement.style.top) || 42.2
      };
      const target = cfg.doorTarget || { x: 90.8, y: 39.65 };
      const duration = cfg.walkMs || 2200;
      setAfterExitKFacing(target.x - start.x, target.y - start.y);
      const startedAt = performance.now();
      floorElevenAfterExit.walking = true;
      return new Promise((resolve) => {
        const tick = () => {
          const progress = Math.min(
            1,
            (performance.now() - startedAt) / Math.max(1, duration)
          );
          setAfterExitKPosition({
            x: start.x + (target.x - start.x) * progress,
            y: start.y + (target.y - start.y) * progress
          });
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            setAfterExitKPosition(target);
            floorElevenAfterExit.walking = false;
            resolve();
          }
        };
        requestAnimationFrame(tick);
      });
    };

    const startFloorElevenAfterExit = () => {
      if (floorElevenAfterExit.started) return;
      floorElevenAfterExit.started = true;
      floorElevenAfterExit.kStanding =
        floorElevenInterruption.kStanding;
      floorElevenAfterExit.k =
        floorElevenInterruption.kStanding && floorElevenInterruption.k
          ? {
            x: floorElevenInterruption.k.x,
            y: floorElevenInterruption.k.y
          }
          : {
            x: beggarConfig.k && beggarConfig.k.left
              ? beggarConfig.k.left
              : 56.2,
            y: beggarConfig.k && beggarConfig.k.top
              ? beggarConfig.k.top
              : 42.2
          };
      doorLocked = true;
      keys.clear();
      pauseCorridorRitual();
      if (beggarKElement) beggarKElement.hidden = false;
      if (beggarNameElement) beggarNameElement.hidden = false;

      shiftStandingKLeftForDialogue().then(() => {
        showCorridorDoorMessage(
          floorElevenAfterExitConfig.dialogueLines || [],
          async () => {
            doorLocked = true;
            keys.clear();
            floorElevenAfterExit.dialogueDone = true;
            await standKForAfterExit();
            await walkKTo1104();
            showInstantOverheard(
              '',
              floorElevenAfterExitConfig.unlockSound || '（撬锁声）',
              floorElevenAfterExitConfig.unlockSoundMs || 1000,
              () => {
                if (beggarKElement) beggarKElement.hidden = true;
                if (beggarNameElement) beggarNameElement.hidden = true;
                floorElevenAfterExit.kGone = true;
                floorElevenAfterExit.done = true;
                doorLocked = false;
                keys.clear();
                resumeCorridorRitual();
                updateCorridorDoorHighlight();
                window.dispatchEvent(new CustomEvent(
                  'game:floor-eleven-after-exit-complete'
                ));
              }
            );
          }
        );
      });
    };

    const showInterventionMovementBlocked = () => {
      if (!floorElevenInterruption.movementBlocked ||
          !floorElevenInterruption.lockUntilThugsGone ||
          (corridorDialogue && !corridorDialogue.hidden)) {
        return;
      }
      const text =
        floorElevenInterruptionConfig.movementBlockedLine ||
        '你打不过他们，先不要乱动。';
      showCorridorDoorMessage(
        [characterDisplayName('K') + '：' + text],
        () => {
          const stillBlocked =
            floorElevenInterruption.active &&
            floorElevenInterruption.movementBlocked &&
            floorElevenInterruption.lockUntilThugsGone;
          doorLocked = stillBlocked;
          keys.clear();
          updateCorridorDoorHighlight();
        }
      );
    };

    const maybeShowOldManDepartureDialogue = () => {
      const departedAt = oldManConfig.boardedAtMs || 16600;
      if (oldManDepartureDialogueShown ||
          !corridorRitualClock.started ||
          corridorRitualSeconds() * 1000 < departedAt ||
          !corridorScene ||
          corridorScene.hidden ||
          doorLocked ||
          corridorInvestigationOpen) {
        return;
      }
      oldManDepartureDialogueShown = true;
      pauseCorridorRitual();
      showCorridorDoorMessage([
        {
          segments: [
            { text: '（没有帮到老爷爷，要去解决混混才行）' }
          ]
        },
        {
          segments: [
            { text: '（先要知道' },
            { text: '混混们在哪儿', warning: true },
            { text: '）' }
          ]
        }
      ], () => {
        corridorServicesUnlocked = true;
        resumeCorridorRitual();
        updateCorridorDoorHighlight();
      });
    };

    const showFloorElevenLockedMessage = () => {
      if (doorLocked) return;
      pauseCorridorRitual();
      showCorridorDoorMessage([
        '（现在还不是离开的时候）',
        '（要阻止混混杀人）'
      ], () => {
        resumeCorridorRitual();
        updateCorridorDoorHighlight();
      });
    };

    const hideNpcChoice = (resumeClock = true) => {
      if (npcChoice) npcChoice.hidden = true;
      npcChoiceTarget = null;
      if (!resumeClock) return;
      doorLocked = false;
      keys.clear();
      resumeCorridorRitual();
      updateCorridorDoorHighlight();
    };

    const showNpcChoice = (npc) => {
      if (!npcChoice || !npc || doorLocked) return;
      doorLocked = true;
      npcChoiceTarget = npc;
      keys.clear();
      pauseCorridorRitual();
      if (doorBubble) doorBubble.hidden = true;
      npcChoice.style.left = npc.x + '%';
      npcChoice.style.top = (npc.y - 12) + '%';
      npcChoice.style.transform = 'translate(-50%, -100%)';
      npcChoice.hidden = false;
    };

    const closeCorridorInvestigation = () => {
      if (!corridorInvestigationOpen) return;
      corridorInvestigationOpen = false;
      if (investigationOverlay) investigationOverlay.hidden = true;
      doorLocked = false;
      keys.clear();
      resumeCorridorRitual();
      updateCorridorDoorHighlight();
    };

    const showCorridorInvestigation = (data) => {
      if (!investigationOverlay || !data) return;
      investigationOverlay.dataset.characterId = data.characterId || '';
      if (investigationName) investigationName.textContent = data.name;
      if (investigationBig) investigationBig.src = data.big;
      if (investigationInfo) investigationInfo.textContent = data.info;
      doorLocked = true;
      keys.clear();
      pauseCorridorRitual();
      if (doorBubble) doorBubble.hidden = true;
      investigationOverlay.hidden = false;
      corridorInvestigationOpen = true;
    };
    const showOldManInvestigation = () => {
      roomProgress.visitedCorridor = true;
      showCorridorInvestigation(oldManInvestigationData(true));
    };
    const showNpcInvestigation = (characterId) => {
      showCorridorInvestigation(corridorNpcInvestigationData(characterId));
    };

    if (investigationExit) {
      investigationExit.addEventListener('click', (event) => {
        if (!corridorInvestigationOpen) return;
        event.preventDefault();
        event.stopPropagation();
        closeCorridorInvestigation();
      });
    }

    window.addEventListener('keydown', (event) => {
      if (!corridorInvestigationOpen || event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closeCorridorInvestigation();
    }, true);

    const hideStairChoice = () => {
      if (stairChoice) stairChoice.hidden = true;
      activeStairDoor = null;
    };

    const showStairChoice = (door) => {
      if (!stairChoice || !door || doorLocked) return;
      doorLocked = true;
      activeStairDoor = door;
      keys.clear();
      pauseCorridorRitual();
      if (doorBubble) doorBubble.hidden = true;
      const bubble = door.bubble || {};
      stairChoice.style.left = (bubble.left || 50) + '%';
      stairChoice.style.top = (bubble.top || 50) + '%';
      stairChoice.style.transform =
        bubble.transform || 'translate(-50%, -100%)';
      stairChoice.hidden = false;
    };

    const animateCorridorPerson = (target, duration) => new Promise((resolve) => {
      const dx = target.x - x;
      const dy = target.y - y;
      if (Math.abs(dx) >= Math.abs(dy)) {
        setFacing(dx < 0 ? 'left' : 'right');
      } else {
        setFacing(dy < 0 ? 'up' : 'down');
      }
      person.classList.add('is-changing-floor');
      void person.offsetWidth;
      x = target.x;
      y = target.y;
      person.style.left = x + '%';
      person.style.top = y + '%';
      setTimeout(resolve, duration);
    });

    const startStairTransition = async (door, direction) => {
      if (stairTransitioning || !door) return;
      const stair = door.id === stairConfig.left?.id
        ? stairConfig.left
        : stairConfig.middle;
      if (!stair) return;
      const duration = stairConfig.animationMs || 1500;
      const origin = { x, y };
      const anchor = { x: stair.x, y: stair.y };
      stairTransitioning = true;
      hideStairChoice();
      resumeCorridorRitual();
      await animateCorridorPerson(anchor, duration);
      corridorFloor += direction;
      updateCorridorFloorLabels();
      syncCorridorRitual();
      if (corridorFloor >= 1 && corridorFloor <= 7) {
        await showNoviceGuidance();
      }
      await animateCorridorPerson(origin, duration);
      person.classList.remove('is-changing-floor');
      stairTransitioning = false;
      doorLocked = false;
      keys.clear();
      updateCorridorDoorHighlight();
      window.dispatchEvent(new CustomEvent('game:corridor-floor-change', {
        detail: { floor: corridorFloor }
      }));
    };

    const chooseStairDirection = (direction, closeOnly = false) => {
      if (closeOnly) {
        hideStairChoice();
        doorLocked = false;
        resumeCorridorRitual();
        updateCorridorDoorHighlight();
        return;
      }
      const door = activeStairDoor;
      if (!door) return;
      if ((direction === 'up' &&
           corridorFloor >= (elevatorConfig.topFloor || 11)) ||
          (direction === 'down' && corridorFloor <= 3)) {
        hideStairChoice();
        showCorridorDoorMessage(['待做'], () => {
          resumeCorridorRitual();
          updateCorridorDoorHighlight();
        });
        return;
      }
      startStairTransition(door, direction === 'up' ? 1 : -1);
    };

    stairChoiceButtons.forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const choice = button.dataset.choice;
        if (choice === 'exit') {
          chooseStairDirection(null, true);
        } else {
          chooseStairDirection(choice);
        }
      });
    });

    window.addEventListener('keydown', (event) => {
      if (!stairChoice || stairChoice.hidden) return;
      const action = event.code === 'KeyW'
        ? 'up'
        : event.code === 'KeyS'
          ? 'down'
          : event.key === 'Escape'
            ? 'exit'
            : null;
      if (!action) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (action === 'exit') {
        chooseStairDirection(null, true);
      } else {
        chooseStairDirection(action);
      }
    }, true);

    const triggerElevatorInteraction = () => {
      if (!activeElevator) return;
      if (floorElevenLocked || ritualState.elevator.boardingLocked) {
        showFloorElevenLockedMessage();
        return;
      }
      if (corridorServicesUnlocked) {
        const elevatorRideActive = elevatorRide.moving ||
          elevatorRide.dwellTimer ||
          elevatorRide.requests.size > 0;
        if (elevatorRideActive) {
          queueElevatorFloor(corridorFloor, true);
        } else {
          const now = corridorRitualSeconds() * 1000;
          const originalWorkEnd = elevatorConfig.reachesTopAtMs || 18600;
          const floorMs = elevatorConfig.floorTravelMs ||
            ritualConfig.floorTravelMs || 1000;
          const originalWorkPending = now < originalWorkEnd;
          const fromFloor = originalWorkPending
            ? (elevatorConfig.topFloor || 11)
            : ritualState.elevator.floor;
          elevatorSummon.requested = true;
          elevatorSummon.targetFloor = corridorFloor;
          elevatorSummon.fromFloor = fromFloor;
          elevatorSummon.departAt = originalWorkPending ? originalWorkEnd : now;
          elevatorSummon.arriveAt = elevatorSummon.departAt +
            Math.abs(corridorFloor - fromFloor) * floorMs;
        }
      }
      window.dispatchEvent(new CustomEvent('game:corridor-elevator', {
        detail: {
          floor: ritualState.elevator.floor,
          atCurrentFloor: ritualState.elevator.atCurrentFloor,
          accessible: ritualState.elevator.accessible,
          targetFloor: elevatorSummon.targetFloor
        }
      }));
    };

    const directionBetweenPoints = (fromX, fromY, toX, toY) => {
      const dx = toX - fromX;
      const dy = toY - fromY;
      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx < 0 ? 'left' : 'right';
      }
      return dy < 0 ? 'up' : 'down';
    };

    const faceNpcTowardPlayer = (npc) => {
      if (!npc) return null;
      const direction = directionBetweenPoints(npc.x, npc.y, x, y);
      forcedNpcDirections.set(npc.key, direction);
      if (npc.key === 'oldMan') {
        forcedOldManDirection = direction;
        syncCorridorRitual();
      } else if (npc.key === 'landlady') {
        setNpcPosition(
          landladyElement,
          { x: npc.x, y: npc.y, visible: true },
          direction,
          landladyConfig.sprites || {},
          landladyNameElement
        );
      } else if (npc.key === 'bb1001' || npc.key === 'bb1104') {
        setNpcPosition(
          npc.key === 'bb1001' ? bb1001Element : bb1104Element,
          { x: npc.x, y: npc.y, visible: true },
          direction,
          floorElevenThugSprites[npc.key] || {},
          npc.key === 'bb1001' ? bb1001NameElement : bb1104NameElement
        );
      } else if (npc.key === 'K' &&
                 floorElevenInterruption.kStanding) {
        setAfterExitKFacing(x - npc.x, y - npc.y);
      } else if (npc.key === 'ironhead' && corridorIronhead) {
        setNpcPosition(
          corridorIronhead,
          { x: npc.x, y: npc.y, visible: true },
          direction,
          ironheadArrivalConfig.sprites || {},
          corridorIronheadName
        );
      }
      return direction;
    };

    const startFloorElevenTalk = (npc) => {
      if ((npc.key === 'bb1001' || npc.key === 'bb1104') &&
          (floorElevenOverheard.done || floorElevenExit.active)) {
        setFacing(directionBetweenPoints(x, y, npc.x, npc.y));
        faceNpcTowardPlayer(npc);
        const duration = floorElevenExitConfig.refusalDurationMs || 2000;
        showInstantOverheard(
          '‘' + characterDisplayName(npc.key) + '’',
          floorElevenExitConfig.refusalText || '拒绝了你的对话',
          duration,
          () => {
            doorLocked = false;
            keys.clear();
            resumeCorridorRitual();
            updateCorridorDoorHighlight();
          }
        );
        return;
      }
      const sourceLines = floorElevenTalkConfig.lines || [];
      if (!sourceLines.length) return;
      const interruptionSnapshot =
        floorElevenOverheard.active && !floorElevenOverheard.done
          ? {
            lineIndex: floorElevenOverheard.lineIndex,
            elapsedMs: corridorRitualSeconds() * 1000 -
              floorElevenOverheard.startedAt
          }
          : null;
      if (floorElevenOverheard.done && npc.key === 'oldMan') {
        setFacing(directionBetweenPoints(x, y, npc.x, npc.y));
        faceNpcTowardPlayer(npc);
        showCorridorDoorMessage(
          [characterDisplayName('bb905') + '：你过来干什么？'],
          () => {
            forcedOldManDirection = null;
            resumeCorridorRitual();
            updateCorridorDoorHighlight();
          }
        );
        return;
      }
      const meeting = oldManConfig.floorElevenMeeting || {};
      const faceTarget = npc.key === 'bb1104'
        ? npc
        : meeting.bb1001 || npc;
      setFacing(directionBetweenPoints(x, y, faceTarget.x, faceTarget.y));
      faceNpcTowardPlayer(npc);
      const lines = sourceLines.map((line) => {
        const text = String(line.text || '').replace(
          /\{\{([^}]+)\}\}/g,
          (match, characterId) => characterDisplayName(characterId)
        );
        return line.speakerId
          ? characterDisplayName(line.speakerId) + '：' + text
          : text;
      });
      showCorridorDoorMessage(lines, () => {
        if (npc.key === 'oldMan') forcedOldManDirection = null;
        if (interruptionSnapshot &&
            !floorElevenInterruption.done &&
            !floorElevenExit.active &&
            !floorElevenExit.done &&
            floorElevenOverheard.active) {
          floorElevenInterruption.resumeLineIndex =
            interruptionSnapshot.lineIndex;
          floorElevenInterruption.resumeElapsedMs =
            interruptionSnapshot.elapsedMs;
          void startFloorElevenInterruption();
        } else {
          resumeCorridorRitual();
          updateCorridorDoorHighlight();
        }
      });
    };

    const chooseNpcAction = (action) => {
      const npc = npcChoiceTarget;
      if (!npc) return;
      if (action === 'exit') {
        hideNpcChoice(true);
        return;
      }
      hideNpcChoice(false);
      window.dispatchEvent(new CustomEvent('game:corridor-npc-action', {
        detail: { npc: npc.key, name: npc.name, action }
      }));
      if (npc.key === 'oldMan' && action === 'investigate') {
        showOldManInvestigation();
        return;
      }
      if ((npc.key === 'bb1001' || npc.key === 'bb1104') &&
          action === 'investigate') {
        showNpcInvestigation(npc.key);
        return;
      }
      if (npc.key === 'K' && action === 'investigate') {
        showNpcInvestigation('K');
        return;
      }
      if (npc.key === 'ironhead' && action === 'investigate') {
        showNpcInvestigation('ironhead');
        return;
      }
      if (npc.key === 'ironhead' && action === 'talk') {
        const dx = npc.x - x;
        const dy = npc.y - y;
        setFacing(Math.abs(dx) >= Math.abs(dy)
          ? (dx < 0 ? 'left' : 'right')
          : (dy < 0 ? 'up' : 'down'));
        faceNpcTowardPlayer(npc);
        const lines = (ironheadArrivalConfig.talkLines || [])
          .map((text) => npc.name + '：' + text);
        showCorridorDoorMessage(lines, () => {
          resumeCorridorRitual();
          updateCorridorDoorHighlight();
        });
        return;
      }
      if (corridorFloor === 11 &&
          action === 'talk' &&
          (npc.key === 'oldMan' ||
           npc.key === 'bb1001' ||
           npc.key === 'bb1104')) {
        startFloorElevenTalk(npc);
        return;
      }
      if (npc.key === 'oldMan' && action === 'talk') {
        const directionBetween = (fromX, fromY, toX, toY) => {
          const dx = toX - fromX;
          const dy = toY - fromY;
          if (Math.abs(dx) >= Math.abs(dy)) {
            return dx < 0 ? 'left' : 'right';
          }
          return dy < 0 ? 'up' : 'down';
        };
        setFacing(directionBetween(x, y, npc.x, npc.y));
        forcedOldManDirection = directionBetween(npc.x, npc.y, x, y);
        syncCorridorRitual();
        const lines = oldManConfig.talkLines || [];
        showCorridorDoorMessage(lines, () => {
          forcedOldManDirection = null;
          resumeCorridorRitual();
          updateCorridorDoorHighlight();
        });
        return;
      }
      if (npc.key === 'K' && action === 'talk') {
        setFacing(directionBetweenPoints(x, y, npc.x, npc.y));
        faceNpcTowardPlayer(npc);
        const duration = beggarConfig.talkRefusalDurationMs || 2000;
        showInstantOverheard(
          `‘${npc.name}’`,
          beggarConfig.talkRefusalText || '拒绝了你的对话',
          duration,
          () => {
            doorLocked = false;
            keys.clear();
            resumeCorridorRitual();
            updateCorridorDoorHighlight();
          }
        );
        return;
      }
      const message = action === 'investigate'
        ? npc.name + '：（调查内容待接入）'
        : npc.name + '：（对话内容待接入）';
      if (action === 'talk') faceNpcTowardPlayer(npc);
      showCorridorDoorMessage([message], () => {
        resumeCorridorRitual();
        updateCorridorDoorHighlight();
      });
    };

    npcChoiceButtons.forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        chooseNpcAction(button.dataset.choice);
      });
    });

    window.addEventListener('keydown', (event) => {
      if (!npcChoice || npcChoice.hidden) return;
      const action = event.code === 'KeyW'
        ? 'investigate'
        : event.code === 'KeyS'
          ? 'talk'
          : event.key === 'Escape'
            ? 'exit'
            : null;
      if (!action) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const button = npcChoiceButtons.find(
        (item) => item.dataset.choice === action
      );
      if (button) button.click();
    }, true);

    const hideDoorChoice = () => {
      if (doorChoice) doorChoice.hidden = true;
    };

    const showDoorChoice = (door) => {
      if (!doorChoice || !door || doorLocked) return;
      doorLocked = true;
      keys.clear();
      if (doorBubble) doorBubble.hidden = true;
      const bubble = door.bubble || {};
      doorChoice.style.left = (bubble.left || 0) + '%';
      doorChoice.style.top = (bubble.top || 0) + '%';
      doorChoice.style.transform = bubble.transform || 'translate(-8%, -90%)';
      doorChoice.hidden = false;
    };

    const returnTo905Door = () => {
      doorLocked = true;
      if (doorBubble) doorBubble.hidden = true;
      if (corridorDialogue) corridorDialogue.hidden = true;
      const corridorScene = document.getElementById('corridorScene');
      const roomScene = document.getElementById('roomScene');
      if (corridorScene) corridorScene.hidden = true;
      if (roomScene) roomScene.hidden = false;
      person.hidden = true;
      const roomPerson = document.getElementById('roomPerson');
      if (roomPerson) {
        roomPerson.src = 'assets/P_side.png';
        roomPerson.style.transform = 'translate(-50%, -50%)';
        roomPerson.dataset.standing = 'true';
        beginRoomPlayerMovement(roomPerson);
      }
      window.dispatchEvent(new CustomEvent('room:return', {
        detail: { x: 72.85, y: 20.54, facing: 'down' }
      }));
    };

    const startCorridorDoorInteraction = (door) => {
      if (!door || doorLocked) return;
      const leftStairId = stairConfig.left && stairConfig.left.id;
      const middleStairId = stairConfig.middle && stairConfig.middle.id;
      if (floorElevenLocked &&
          (door.id === leftStairId || door.id === middleStairId)) {
        showFloorElevenLockedMessage();
        return;
      }
      if (corridorServicesUnlocked &&
          (door.id === leftStairId || door.id === middleStairId)) {
        showStairChoice(door);
        return;
      }
      if (door.action === 'enter-hq1' && corridorFloor === 9) {
        doorLocked = true;
        if (doorBubble) doorBubble.hidden = true;
        if (corridorDialogue) corridorDialogue.hidden = true;
        enterHqBase();
        return;
      }
      if (corridorServicesUnlocked) {
        showDoorChoice(door);
        return;
      }
      if (analysisStoryProgress.finished &&
          (door.action === 'visit-901' || door.action === 'return-905')) {
        showDoorChoice(door);
        return;
      }
      if (door.action === 'return-905') {
        returnTo905Door();
        return;
      }
      if (door.action === 'visit-901') {
        showCorridorDoorMessage(['（还是先去一次901吧）']);
        return;
      }
      if (door.action === 'zone-wait') {
        showCorridorDoorMessage(analysisStoryProgress.finished ? [
          '现在还不是上下楼的时候。',
          {
            segments: [
              { text: '（要去' },
              { text: '提醒老爷爷', warning: true },
              { text: '）' }
            ]
          }
        ] : [
          '现在还不是上下楼的时候。',
          '先去一次901吧。'
        ]);
        return;
      }
      window.dispatchEvent(new CustomEvent('game:corridor-door', {
        detail: { id: door.id, action: door.action || 'none' }
      }));
    };

    window.addEventListener('corridor:resume', (event) => {
      const detail = event.detail || {};
      x = isFinite(detail.x) ? detail.x : 23.44;
      y = isFinite(detail.y) ? detail.y : 58.89;
      person.style.left = x + '%';
      person.style.top = y + '%';
      facing = 'reset';
      setFacing(detail.facing || 'right');
      corridorFloor = isFinite(detail.floor) ? detail.floor : 9;
      if (detail.servicesUnlocked) corridorServicesUnlocked = true;
      if (detail.departureDialogueHandled) {
        oldManDepartureDialogueShown = true;
      }
      updateCorridorFloorLabels();
      doorLocked = false;
      keys.clear();
      activeDoor = null;
      activeNpc = null;
      activeElevator = false;
      hideDoorChoice();
      hideStairChoice();
      if (npcChoice && !npcChoice.hidden) hideNpcChoice(false);
      closeCorridorInvestigation();
      resumeCorridorRitual();
      if (doorBubble) doorBubble.hidden = true;
      if (corridorDialogue) corridorDialogue.hidden = true;
      person.hidden = false;
      updateCorridorDoorHighlight();
    });

    doorChoiceButtons.forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const choice = button.dataset.choice;
        if (choice === 'exit') {
          hideDoorChoice();
          doorLocked = false;
          keys.clear();
          updateCorridorDoorHighlight();
          return;
        }
        hideDoorChoice();
        if (choice === 'open') {
          showCorridorDoorMessage(['（锁住了，需要钥匙）']);
        } else if (choice === 'knock') {
          showCorridorDoorMessage(['（没有人）']);
        }
      });
    });

    window.addEventListener('keydown', (event) => {
      if (!doorChoice || doorChoice.hidden) return;
      const action = event.code === 'KeyW'
        ? 'open'
        : event.code === 'KeyS'
          ? 'knock'
          : event.key === 'Escape'
            ? 'exit'
            : null;
      if (!action) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const button = doorChoiceButtons.find(
        (item) => item.dataset.choice === action
      );
      if (button) button.click();
    }, true);

    const updateElevatorRideDisplay = () => {
      const shownFloor = Math.round(elevatorRide.exactFloor);
      if (elevatorSceneFloor) {
        elevatorSceneFloor.textContent = shownFloor + 'F';
      }
      elevatorFloorButtonElements.forEach((button) => {
        button.classList.toggle(
          'is-active',
          elevatorRide.requests.has(Number(button.dataset.floor))
        );
      });
    };

    const hideElevatorDialogue = () => {
      if (elevatorDialogue) elevatorDialogue.hidden = true;
    };

    const showElevatorTodo = () => {
      if (!elevatorDialogue || !elevatorDialogueText) return;
      elevatorDialogueText.textContent = '待做';
      elevatorDialogue.hidden = false;
    };

    const showElevatorFloorLocked = () => {
      if (!elevatorDialogue || !elevatorDialogueText) return;
      elevatorDialogueText.textContent =
        '（现在还不是离开的时候）\n（要阻止混混杀人）';
      elevatorDialogue.hidden = false;
    };

    const selectNextElevatorFloor = () => {
      const requests = Array.from(elevatorRide.requests).sort((a, b) => a - b);
      if (!requests.length) return null;
      const current = elevatorRide.exactFloor;
      const above = requests.filter((floor) => floor > current + .001);
      const below = requests.filter((floor) => floor < current - .001);
      const exact = requests.find((floor) => Math.abs(floor - current) <= .001);
      if (exact !== undefined && elevatorRide.direction === 0) return exact;
      if (elevatorRide.direction > 0) {
        if (above.length) return above[0];
        if (below.length) {
          elevatorRide.direction = -1;
          return below[below.length - 1];
        }
      } else if (elevatorRide.direction < 0) {
        if (below.length) return below[below.length - 1];
        if (above.length) {
          elevatorRide.direction = 1;
          return above[0];
        }
      }
      if (exact !== undefined) return exact;
      if (above.length) {
        elevatorRide.direction = 1;
        return above[0];
      }
      elevatorRide.direction = -1;
      return below[below.length - 1];
    };

    const finishElevatorArrival = (target) => {
      elevatorRide.exactFloor = target;
      elevatorRide.floor = target;
      elevatorRide.targetFloor = target;
      elevatorRide.moving = false;
      elevatorRide.arrived = true;
      if (elevatorEntered) {
        corridorFloor = target;
        updateCorridorFloorLabels();
      }
      const now = corridorRitualSeconds() * 1000;
      elevatorSummon.requested = true;
      elevatorSummon.targetFloor = target;
      elevatorSummon.fromFloor = target;
      elevatorSummon.departAt = now;
      elevatorSummon.arriveAt = now;
      updateElevatorRideDisplay();
      const showGuidance = elevatorEntered &&
        target >= 1 &&
        target <= 7;
      if (elevatorLeaveButton) elevatorLeaveButton.hidden = showGuidance;
      window.dispatchEvent(new CustomEvent('game:elevator-arrive', {
        detail: { floor: target }
      }));
      const beginDwell = () => {
        if (elevatorLeaveButton && elevatorEntered) {
          elevatorLeaveButton.hidden = false;
        }
        if (elevatorRide.dwellTimer) clearTimeout(elevatorRide.dwellTimer);
        elevatorRide.dwellTimer = setTimeout(() => {
          elevatorRide.dwellTimer = null;
          elevatorRide.requests.delete(target);
          updateElevatorRideDisplay();
          if (!elevatorRide.requests.size) {
            elevatorRide.direction = 0;
            return;
          }
          elevatorRide.moving = false;
          if (elevatorLeaveButton) elevatorLeaveButton.hidden = true;
          startNextElevatorRide();
        }, elevatorConfig.dwellMs || 5000);
      };
      if (showGuidance) {
        showNoviceGuidance().then(beginDwell);
      } else {
        beginDwell();
      }
    };

    const startNextElevatorRide = () => {
      if (elevatorRide.moving) return;
      const target = selectNextElevatorFloor();
      if (target === null) {
        elevatorRide.direction = 0;
        return;
      }
      elevatorRide.targetFloor = target;
      if (Math.abs(target - elevatorRide.exactFloor) <= .001) {
        finishElevatorArrival(target);
        return;
      }
      elevatorRide.arrived = false;
      elevatorRide.moving = true;
      if (elevatorLeaveButton) elevatorLeaveButton.hidden = true;
      const fromFloor = elevatorRide.exactFloor;
      const duration = Math.abs(target - fromFloor) * 1000;
      const startedAt = performance.now();
      elevatorRide.timer = setInterval(() => {
        const progress = Math.min(1, (performance.now() - startedAt) / duration);
        elevatorRide.exactFloor = fromFloor + (target - fromFloor) * progress;
        updateElevatorRideDisplay();
        if (progress < 1) return;
        clearInterval(elevatorRide.timer);
        elevatorRide.timer = null;
        finishElevatorArrival(target);
      }, 16);
    };

    const queueElevatorFloor = (targetFloor, allowOutside = false) => {
      if (floorElevenLocked ||
          (!elevatorEntered && !allowOutside) ||
          activeNoviceGuidance) return;
      const target = Math.max(1, Math.min(11, targetFloor));
      hideElevatorDialogue();
      elevatorRide.requests.add(target);
      const targetAheadAndCloser =
        elevatorRide.moving &&
        ((elevatorRide.direction > 0 &&
          target > elevatorRide.exactFloor + .001 &&
          target < elevatorRide.targetFloor - .001) ||
         (elevatorRide.direction < 0 &&
          target < elevatorRide.exactFloor - .001 &&
          target > elevatorRide.targetFloor + .001));
      if (targetAheadAndCloser) {
        if (elevatorRide.timer) clearInterval(elevatorRide.timer);
        elevatorRide.timer = null;
        elevatorRide.moving = false;
        startNextElevatorRide();
        updateElevatorRideDisplay();
        return;
      }
      if (!elevatorRide.moving && !elevatorRide.dwellTimer) {
        elevatorRide.direction = Math.sign(target - elevatorRide.exactFloor);
        startNextElevatorRide();
      }
      updateElevatorRideDisplay();
    };

    const toggleElevatorFloor = (targetFloor) => {
      if (!elevatorEntered || activeNoviceGuidance) return;
      if (floorElevenLocked) {
        hideElevatorDialogue();
        showElevatorFloorLocked();
        return;
      }
      const target = Math.max(1, Math.min(11, targetFloor));
      hideElevatorDialogue();
      if (!elevatorRide.requests.has(target)) {
        queueElevatorFloor(target);
        return;
      }
      elevatorRide.requests.delete(target);
      updateElevatorRideDisplay();
      window.dispatchEvent(new CustomEvent('game:elevator-cancel-floor', {
        detail: { floor: target }
      }));
      const affectsCurrentStop = target === elevatorRide.targetFloor &&
        (elevatorRide.moving || elevatorRide.dwellTimer);
      if (!affectsCurrentStop || !elevatorRide.requests.size) return;
      if (elevatorRide.timer) clearInterval(elevatorRide.timer);
      elevatorRide.timer = null;
      if (elevatorRide.dwellTimer) clearTimeout(elevatorRide.dwellTimer);
      elevatorRide.dwellTimer = null;
      elevatorRide.moving = false;
      if (elevatorLeaveButton) elevatorLeaveButton.hidden = true;
      startNextElevatorRide();
    };

    const enterCorridorElevator = () => {
      if (elevatorEntered || !elevatorScene) return;
      elevatorEntered = true;
      doorLocked = true;
      keys.clear();
      if (!elevatorRide.moving &&
          !elevatorRide.dwellTimer &&
          !elevatorRide.requests.size) {
        elevatorRide.floor = corridorFloor;
        elevatorRide.exactFloor = corridorFloor;
        elevatorRide.targetFloor = corridorFloor;
        elevatorRide.direction = 0;
        elevatorRide.arrived = true;
      }
      hideElevatorDialogue();
      updateElevatorRideDisplay();
      if (elevatorLeaveButton) {
        elevatorLeaveButton.hidden = !elevatorRide.arrived;
      }
      if (corridorScene) corridorScene.hidden = true;
      elevatorScene.hidden = false;
      window.dispatchEvent(new CustomEvent('game:corridor-elevator-enter', {
        detail: { floor: Math.round(elevatorRide.exactFloor) }
      }));
    };

    const leaveCorridorElevator = () => {
      if (!elevatorEntered || !elevatorScene || !elevatorRide.arrived) return;
      if (elevatorRide.floor < 3) {
        showElevatorTodo();
        return;
      }
      elevatorEntered = false;
      elevatorScene.hidden = true;
      if (corridorScene) corridorScene.hidden = false;
      person.hidden = false;
      corridorFloor = elevatorRide.floor;
      updateCorridorFloorLabels();
      x = 79.3;
      y = 76.2;
      person.style.left = x + '%';
      person.style.top = y + '%';
      setFacing('up');
      doorLocked = false;
      keys.clear();
      updateCorridorDoorHighlight();
      window.dispatchEvent(new CustomEvent('game:corridor-elevator-close', {
        detail: { floor: corridorFloor }
      }));
    };

    if (elevatorLeaveButton) {
      elevatorLeaveButton.addEventListener('click', leaveCorridorElevator);
    }
    if (elevatorDialogue) {
      elevatorDialogue.addEventListener('click', hideElevatorDialogue);
    }

    if (doorBubble) {
      doorBubble.addEventListener('click', (event) => {
        event.stopPropagation();
        if (!doorBubble.hidden && !doorLocked) {
          if (activeNpc) {
            showNpcChoice(activeNpc);
          } else if (activeElevator) {
            triggerElevatorInteraction();
          } else {
            startCorridorDoorInteraction(activeDoor);
          }
        }
      });
    }

    window.addEventListener('keydown', (event) => {
      if (event.code === 'KeyE') {
        if (doorBubble && !doorBubble.hidden && !doorLocked) {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (activeNpc) {
            showNpcChoice(activeNpc);
          } else if (activeElevator) {
            triggerElevatorInteraction();
          } else {
            startCorridorDoorInteraction(activeDoor);
          }
        }
        return;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
      ].indexOf(event.code) < 0) return;
      event.preventDefault();
      if (floorElevenInterruption.movementBlocked &&
          floorElevenInterruption.lockUntilThugsGone) {
        event.stopImmediatePropagation();
        if (!event.repeat) showInterventionMovementBlocked();
        return;
      }
      if (doorLocked) return;
      keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
      ].indexOf(event.code) < 0) return;
      event.preventDefault();
      keys.delete(event.code);
    });

    let lastTime = performance.now();
    setInterval(() => {
      const now = performance.now();
      const dt = Math.min(.05, (now - lastTime) / 1000);
      lastTime = now;
      updateCorridorDoorHighlight();
      if (doorLocked) {
        keys.clear();
        return;
      }
      maybeShowOldManDepartureDialogue();
      if (doorLocked) {
        keys.clear();
        return;
      }
      if (corridorServicesUnlocked &&
          !floorElevenLocked &&
          ritualState.elevator.accessible &&
          footInElevator(x, y + halfHeight)) {
        enterCorridorElevator();
        return;
      }
      if (ritualState.elevator.boardingLocked &&
          footInElevator(x, y + halfHeight)) {
        bounceFromElevator();
        updateCorridorDoorHighlight();
        return;
      }
      let moveX = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      let moveY = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) -
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
      if (!moveX && !moveY) return;
      const length = Math.hypot(moveX, moveY) || 1;
      moveX = moveX / length * speed * dt;
      moveY = moveY / length * speed * dt;
      if (ritualState.elevator.boardingLocked &&
          footInElevator(x + moveX, y + halfHeight + moveY)) {
        bounceFromElevator();
        updateCorridorDoorHighlight();
        return;
      }
      let appliedX = 0;
      let appliedY = 0;
      if (canStandAt(x + moveX, y + moveY)) {
        appliedX = moveX;
        appliedY = moveY;
      } else if (canStandAt(x + moveX, y)) {
        appliedX = moveX;
      } else if (canStandAt(x, y + moveY)) {
        appliedY = moveY;
      }
      if (!appliedX && !appliedY) return;
      x += appliedX;
      y += appliedY;
      person.style.left = x + '%';
      person.style.top = y + '%';
      setFacing(Math.abs(appliedX) >= Math.abs(appliedY)
        ? (appliedX < 0 ? 'left' : 'right')
        : (appliedY < 0 ? 'up' : 'down'));
      updateCorridorDoorHighlight();
    }, 16);
  }

  function updateRoomCharacterDepth() {
    const canvas = document.querySelector('.room-canvas');
    if (!canvas) return;
    const canvasRect = canvas.getBoundingClientRect();
    document.querySelectorAll('[data-room-character]').forEach((character) => {
      const rect = character.getBoundingClientRect();
      const footY = rect.bottom - canvasRect.top;
      character.style.zIndex = String(100 + Math.round(footY));
    });
  }

  function startRoomPlot(box, nameEl, textEl, onFirstAdvance) {
    const lines = CFG.plot0 || [];
    if (!box || !nameEl || !textEl || !lines.length) return;
    box.dataset.mode = 'plot';
    let index = 0;
    let timer = null;
    let completeText = '';
    let complete = false;
    let firstTransitioning = false;

    const finishTyping = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
      textEl.textContent = completeText;
      complete = true;
      box.classList.add('is-complete');
      box.classList.remove('is-typing');
      const paper = document.getElementById('roomPaper');
      if (index === 11 && paper) paper.hidden = false;
    };

    const showLine = () => {
      if (timer) clearInterval(timer);
      timer = null;
      complete = false;
      box.classList.remove('is-complete');
      box.classList.add('is-typing');
      const raw = String(lines[index] || '');
      const match = raw.match(/^([^：:]+)[：:]([\s\S]*)$/);
      if (match) {
        nameEl.textContent = match[1].trim();
        nameEl.hidden = false;
        completeText = match[2];
      } else {
        nameEl.textContent = '';
        nameEl.hidden = true;
        completeText = raw;
      }
      textEl.textContent = '';
      const delay = (CFG.dialogue && CFG.dialogue.charDelay) || 38;
      let charIndex = 0;
      timer = setInterval(() => {
        charIndex += 1;
        textEl.textContent = completeText.slice(0, charIndex);
        if (charIndex >= completeText.length) finishTyping();
      }, delay);
    };

    const advance = () => {
      if (!box || box.hidden || box.dataset.mode !== 'plot') return;
      if (timer) {
        finishTyping();
        return;
      }
      const paper = document.getElementById('roomPaper');
      if (paper && !paper.hidden) return;
      if (!complete || firstTransitioning) return;
      if (index >= lines.length - 1) {
        box.hidden = true;
        delete box.dataset.mode;
        beginRoomPlayerMovement(document.getElementById('roomPerson'));
        return;
      }
      if (index === 0 && typeof onFirstAdvance === 'function') {
        firstTransitioning = true;
        Promise.resolve(onFirstAdvance()).then(() => {
          firstTransitioning = false;
          index += 1;
          showLine();
        });
        return;
      }
      index += 1;
      showLine();
    };

    box.addEventListener('click', advance);
    const paper = document.getElementById('roomPaper');
    if (paper) {
      paper.addEventListener('click', (event) => {
        event.stopPropagation();
        if (box.dataset.mode !== 'plot' ||
            paper.hidden || index !== 11 || !complete) return;
        paper.hidden = true;
        index += 1;
        showLine();
      });
    }
    window.addEventListener('keydown', (event) => {
      if (box.hidden || box.dataset.mode !== 'plot') return;
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        advance();
      }
    });
    showLine();
  }

  window.RoomStory = {
    init(options) {
      stage = options.stage;
      startPrologue = options.onStartPrologue;
      window.addEventListener('keydown', blockEscapeDuringDialogue, true);
      initGameCover();
    }
  };
})();
