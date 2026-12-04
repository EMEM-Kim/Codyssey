# Travel Maker 광고 스토리보드

## [서비스 정체성]

- **서비스 이름** — Travel Maker
- **한 줄 소개(초안)** — 출발지와 이동 가능 시간, 여행 취향에 맞는 주말 여행지를 골라 주는 웹 서비스.
- **톤앤매너(초안)** — 친구가 가까운 여행지를 권하듯 편안하고 담백하게. 저채도 바다색과 모래색, 부드러운 오후 햇빛, 짧은 구어체를 쓴다.

## 캠페인 기획

- **타깃** — 주말에 짧게 떠나고 싶지만 어디 갈지 정하는 데 시간을 쓰기 어려운 국내 여행자.
- **USP(기획안)** — 좋아하는 여행 분위기와 함께 실제 이동에 쓸 수 있는 시간을 기준으로 후보를 좁힌다. 이동 시간 조건은 이번 광고에서 검토하는 서비스 기획이며 기존 구현을 검증한 결과는 아니다.
- **캠페인 목표** — 인지. 짧은 영상 한 편으로 Travel Maker가 내 조건에 맞는 여행지를 추천하는 서비스임을 알린다.
- **핵심 메시지** — 내 시간과 취향에 맞는 주말 여행지를 쉽게 찾을 수 있다.
- **스토리라인** — 가치 전달 구조. 어디 갈지 고민하는 사람 → 시간과 취향에 맞는 추천 → 여행지의 분위기와 브랜드명.
- **생략한 장면** — 회원가입, 지도·동선 상세, 추천 결과 여러 장. 첫 시청에 서비스의 가치와 이름을 기억시키기 위해 조건 두 가지와 추천 한 건에 집중했다.

## [씬 1]

| 필드 | 내용 |
| --- | --- |
| 씬 번호 | 1 |
| 씬 길이 | 0–2초, 2초 |
| 목표 메시지 | 짧은 주말에 갈 곳을 정하는 데 시간이 걸린다. |
| 화면 구성 | 노트북의 여행지 목록을 살펴보는 사람과 오른쪽 상단 자막 ‘이번 주말, 어디 가지?’ |
| 내레이션 | 없음 |
| 사용 도구 | ChatGPT, ChatGPT 이미지 생성, FFmpeg |
| 사용 목적 | 고민을 짧은 질문으로 표현하고, 이미지 오른쪽 상단 여백을 활용해 첫 자막을 배치했다. |
| 입력 프롬프트 원문 | 아래 이미지 생성 입력 참조 |
| 출력 결과 요약 | 왼쪽에 인물과 노트북을 배치하고, 오른쪽에 자막 공간을 남겼다. |
| 생성 결과 파일명 또는 링크 | `exec-2558ffe0-0b99-447d-a2dd-611944dfd048.png` · 편집본 0–2초 |

**[이미지 생성]**

> Create one single widescreen 16:9 photoreal advertising still. A Korean apartment living room, a person only partially visible from behind on the left, looking at a laptop on a beige table, opened with a generic travel image grid, several small real-looking landscape thumbnails, inaccessible unreadable interface with no words. Keep the right upper third clean as negative space for caption, out of focus background. Muted blue-gray and sand tones, warm late afternoon sun, polished calm travel editorial photograph. No text, no logo.

## [씬 2]

| 필드 | 내용 |
| --- | --- |
| 씬 번호 | 2 |
| 씬 길이 | 2–5초, 3초 |
| 목표 메시지 | 이동 시간과 취향으로 여행 후보를 좁힐 수 있다. |
| 화면 구성 | 오른쪽에 해안 추천 카드, 왼쪽에 ‘이동 2시간 · 바다 산책’과 ‘내 시간과 취향에 맞는 여행지’를 표시한다. 이동 시간은 서비스 화면 예시다. |
| 내레이션 | ‘내 시간과 취향에 맞는 여행지.’ |
| 사용 도구 | ChatGPT, ChatGPT 이미지 생성, Supertonic 3, FFmpeg |
| 사용 목적 | 추천 기준을 짧게 전달하고, 자막 여백이 있는 카드 이미지와 한국어 음성으로 메시지를 함께 보여주고 들려준다. |
| 입력 프롬프트 원문 | 아래 이미지·오디오 생성 입력 참조 |
| 출력 결과 요약 | 모래색 배경의 추천 카드와 약 2.67초 분량의 한국어 음성을 확보했다. |
| 생성 결과 파일명 또는 링크 | `exec-ebe87da0-49ea-4e24-9b4c-d2a0ad2bb55f.png`, `scene02_narration.wav` · 편집본 2–5초 |

**[이미지 생성]**

> Create a single widescreen 16:9 high-end travel website advertising composition. Full-bleed warm off-white sand matte background. On the right 55 percent of the frame float a single large minimal rectangular recommendation card, showing ONLY a realistic scenic photograph of a fictional modest Korean east coast village: curving coastal pavement, calm sea, pale blue sky, a little white house, coastal grasses, warm afternoon light. The card has rounded corners and simple subtle shadow, no UI controls or letters. Keep left 43 percent of the overall frame entirely clear and uniformly warm ivory for later copy overlay. Soft desaturated blue, dark marine green and sand palette. No text, no letters, no brands.

**[오디오 생성]** Supertonic 3 입력 문장

> 내 시간과 취향에 맞는 여행지.

## [씬 3]

| 필드 | 내용 |
| --- | --- |
| 씬 번호 | 3 |
| 씬 길이 | 5–9초, 4초 |
| 목표 메시지 | 추천받은 여행을 떠올리게 하고 Travel Maker 이름을 기억시킨다. |
| 화면 구성 | 해안 산책로를 따라 천천히 전진한다. 왼쪽 상단에 ‘Travel Maker’와 ‘이번 주말, Travel Maker와 함께.’를 4초간 표시한다. |
| 내레이션 | ‘이번 주말, 트래블메이커와 함께.’ 발화 뒤에는 파도 소리로 마무리한다. |
| 사용 도구 | ChatGPT 이미지 생성, Adobe Firefly 이미지→영상, Supertonic 3, FFmpeg |
| 사용 목적 | 생성 이미지로 해안 구도와 자막 공간을 정하고 Firefly로 움직임을 얻었다. Supertonic으로 브랜드명이 포함된 음성을 만들고 FFmpeg에서 화면과 음향을 맞췄다. |
| 입력 프롬프트 원문 | 아래 이미지·영상·오디오 생성 입력 참조. Firefly 입력은 전달한 프롬프트 A이며, 사용자 계정에서 실제 입력 전문과 세부 모델은 확인되지 않았다. |
| 출력 결과 요약 | Firefly의 6초 영상은 후반부로 갈수록 구도 변화가 컸다. 초반부를 약 0.64배속으로 편집해 4초간 사용했다. 한국어 음성은 약 3.02초다. |
| 생성 결과 파일명 또는 링크 | [해안 이미지](assets/scene03_coast_img_v01.jpg), Firefly 원본 `The camera moves very slowly for 718006 ujV.mp4`, `scene03_narration.wav` · [Firefly 편집본](광고_TravelMaker_Firefly비교본.mp4) 5–9초 |

**[이미지 생성]**

> Generate a single 16:9 cinematic photorealistic still frame for a Korean domestic weekend travel-destination recommendation web service ad concept. Fictional South Korean east coast seaside village, viewed from pedestrian level from a gently curving coastal path toward a calm blue sea, a few modest white houses at the side and dune grass in the foreground, pale warm late afternoon sun, gentle desaturated blue and sand palette, inviting, quiet, attainable day trip feeling, realistic travel editorial photography. No people, no readable text, logos, signs or advertising. Place visual interest center and right, leave upper left simple sky and water with negative space for later title overlay. Suitable as an image-to-video input for gentle forward camera movement.

**[영상 생성]** Firefly에 사용하도록 전달한 프롬프트 A

> The camera moves very slowly forward along the coastal path. Small waves lap softly against the shore, and the grass sways gently. Keep the horizon level and the upper-left sky clear for a title. One continuous shot.

**[오디오 생성]** Supertonic 3 입력 문장

> 이번 주말, 트래블메이커와 함께.

두 음성의 공통 설정은 언어 `ko`, 기본 보이스 `F1`, 속도 `1.05`, 합성 단계 `12`다. 파도는 신호 합성 효과음이다.

## 프롬프트 수정 기록

- **첫 생성 결과** — Firefly로 받은 영상은 오른쪽 집과 난간이 빠르게 커지며 후반 구도가 많이 달라졌다.
- **프롬프트 B 후보** — 카메라를 거의 고정한 채 직선 전진을 아주 작게 하고, 첫 프레임의 구도가 유지되도록 명시한다.
- **실제 대응** — 사용자가 생성 한도에 도달해 B로 재생성한 결과는 없다. 1차 영상의 0.10–2.75초 구간을 약 0.64배속으로 늦춰 4초로 편집했다. A/B 결과 비교는 미완료다.

> Use the input image as the opening frame and preserve its composition throughout. Keep the camera nearly still with a barely perceptible straight forward move. Keep the horizon level and the upper-left sky clear for a title. Small waves lap softly against the shore, and the grass sways gently. One continuous shot.

## 도구와 출력 규격

| 분류 | 사용 도구 | 작업 |
| --- | --- | --- |
| 텍스트 | ChatGPT | 씬 목표, 자막, 내레이션 문구 작성 |
| 이미지 | ChatGPT 이미지 생성 | 탐색, 추천 카드, 해안 이미지 생성 |
| 영상 | Adobe Firefly | 해안 이미지→영상 생성 |
| 오디오 | Supertonic 3 | 씬 2·3 한국어 음성 생성 |
| 편집 | FFmpeg | 컷 연결, 자막, 재생 속도 조정, 출력 및 검증 |

- **파일명** — 작업용 이미지 `scene03_coast_img_v01.jpg`는 씬 번호·내용·유형·버전을 표기했다. 음성은 씬 번호와 역할을 표시했다. 생성 도구가 붙인 원본 파일명은 위 씬 기록에 남겼다.
- **현재 제출 후보** — [Firefly 편집본](광고_TravelMaker_Firefly비교본.mp4), **9.00초, 1600×900, 16:9, 30fps, H.264 영상·AAC 오디오**. 마지막 4초에 브랜드명과 마무리 문구를 표시한다.
- **비교 자료** — [기존 시안 v2](광고_TravelMaker_시안_v2.mp4). 차분한 확대 효과를 적용한 시안이며, Firefly 편집본의 기준으로 사용했다.
- **소재 출처** — 시각 소재는 ChatGPT 생성 이미지와 Firefly 영상이다. 한국어 음성은 Supertonic 3로 합성했다. 직접 촬영 및 유료 스톡 사용 기록은 없다.
- **제출용 PDF** — 프롬프트 수정 전후 결과를 확보한 뒤 생성 설정과 함께 반영한다.

## 작업 기록

- Travel Maker를 다음 단계와 연결할 여행지 추천 웹 서비스로 정했다.
- 씬의 역할을 탐색, 추천, 브랜드 노출로 나누고 2초·3초·4초로 배분했다.
- 노트북 탐색 화면과 여행지 추천 카드를 이미지로 생성하고 자막 공간을 확보했다.
- 가상의 해안 마을을 이미지로 생성한 뒤 영상 생성용 JPEG로 변환했다.
- Supertonic 3로 씬 2 추천 문장을 합성하고 2.12초에 배치했다.
- 기존 시안 마지막 씬에 엔딩 문구를 추가하고 씬 3 음성을 5.25초에 배치했다.
- Runway에서 업그레이드 안내가 나와 Adobe Firefly로 해안 영상을 생성했다.
- Firefly 원본과 기존 시안을 비교한 뒤 초반부를 느리게 편집했다.
- Firefly 편집본을 디코딩해 9.00초, 1600×900, 30fps 및 오디오 트랙을 확인했다.
