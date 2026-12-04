# Travel Maker 광고 스토리보드

## [서비스 정체성]

- **서비스 이름** — Travel Maker
- **한 줄 소개(초안)** — 출발지와 이동 가능 시간, 여행 취향에 맞는 주말 여행지를 골라 주는 웹 서비스.
- **톤앤매너(초안)** — 친구가 가까운 여행지를 권하듯 편안하고 담백하게. 저채도 바다색과 모래색, 부드러운 오후 햇빛, 짧은 구어체를 쓴다.

**제작** — ChatGPT로 기획·문구·이미지를 제작하고 Supertonic 3와 FFmpeg로 음성 합성과 영상 편집을 진행했다.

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
| 화면 구성 | ChatGPT로 생성한 해안 마을 이미지에 느린 확대를 적용했다. 왼쪽 상단에 ‘Travel Maker’와 ‘이번 주말, Travel Maker와 함께.’를 4초간 표시한다. |
| 내레이션 | ‘이번 주말, 트래블메이커와 함께.’ 발화 뒤에는 파도 소리로 마무리한다. |
| 사용 도구 | ChatGPT 이미지 생성, Supertonic 3, FFmpeg |
| 사용 목적 | ChatGPT로 해안 구도와 자막 여백을 만들고, FFmpeg에서 느린 확대와 브랜드 자막을 적용했다. Supertonic으로 브랜드명이 들어간 음성을 합성했다. |
| 입력 프롬프트 원문 | 아래 ChatGPT 이미지 생성 및 Supertonic 오디오 입력 참조 |
| 출력 결과 요약 | 왼쪽 하늘의 여백을 유지하면서 약한 확대를 적용했다. 한국어 음성은 약 3.02초다. |
| 생성 결과 파일명 또는 링크 | [해안 이미지 A](assets/scene03_coast_img_v01.jpg), `scene03_narration.wav` · [광고 영상](광고_TravelMaker.mp4) 5–9초 |

**[이미지 생성]**

> Generate a single 16:9 cinematic photorealistic still frame for a Korean domestic weekend travel-destination recommendation web service ad concept. Fictional South Korean east coast seaside village, viewed from pedestrian level from a gently curving coastal path toward a calm blue sea, a few modest white houses at the side and dune grass in the foreground, pale warm late afternoon sun, gentle desaturated blue and sand palette, inviting, quiet, attainable day trip feeling, realistic travel editorial photography. No people, no readable text, logos, signs or advertising. Place visual interest center and right, leave upper left simple sky and water with negative space for later title overlay. Suitable as an image-to-video input for gentle forward camera movement.

**[오디오 생성]** Supertonic 3 입력 문장

> 이번 주말, 트래블메이커와 함께.

두 음성의 공통 설정은 언어 `ko`, 기본 보이스 `F1`, 속도 `1.05`, 합성 단계 `12`다. 파도는 신호 합성 효과음이다.

## 프롬프트 수정 기록

마지막 4초 동안 브랜드명을 읽을 넓은 여백을 확인하기 위해, 씬 3의 ChatGPT 이미지 프롬프트를 수정해 다시 생성했다.

| 구분 | 관찰 결과 |
| --- | --- |
| A · 최초 생성 | 왼쪽 하늘과 바다의 여백이 확보됐고, 따뜻한 저녁빛이 강하게 나타났다. |
| B · 수정 후 생성 | 건물·나무·길을 오른쪽에 모으고 왼쪽 상단 여백의 범위를 명시했다. 왼쪽의 파란 하늘 면적이 커졌고 수평선이 더 아래로 내려갔다. |
| 최종 채택 | A의 따뜻한 색감과 구도가 기존 내레이션·파도 소리와 더 잘 맞아 A를 사용했다. B는 자막 여백 비교 자료로 보관한다. |

A 원문은 씬 3의 이미지 생성 항목에 기록했다. 결과물은 [이미지 A](assets/scene03_coast_img_v01.jpg)와 [이미지 B](assets/scene03_coast_img_v02.jpg)다.

**[이미지 생성] 수정 프롬프트 B**

> Generate a single 16:9 cinematic photorealistic still frame for a Korean domestic weekend travel-destination recommendation web service ad concept. Fictional South Korean east coast seaside village, viewed from pedestrian level from a gently curving coastal path toward a calm blue sea, a few modest white houses at the side and dune grass in the foreground, pale warm late afternoon sun, gentle desaturated blue and sand palette, inviting, quiet, attainable day trip feeling, realistic travel editorial photography. No people, no readable text, logos, signs or advertising. Place all houses, trees and the path to the right of center. Leave the upper-left 50 percent width and top 38 percent height as an uninterrupted light blue sky with no branches or buildings, enough space for a large brand name and one subtitle. Keep the horizon level. A still eye-level composition with no implied camera movement.

## 도구와 출력 규격

| 분류 | 사용 도구 | 작업 |
| --- | --- | --- |
| 텍스트 | ChatGPT | 씬 목표, 자막, 내레이션 문구 작성 |
| 이미지 | ChatGPT 이미지 생성 | 탐색, 추천 카드, 해안 이미지 생성 |
| 오디오 | Supertonic 3 | 씬 2·3 한국어 음성 생성 |
| 편집 | FFmpeg | 컷 연결, 해안 이미지 확대, 자막·오디오 배치, 출력 및 검증 |

- **파일명** — 작업용 이미지 `scene03_coast_img_v01.jpg`는 씬 번호·내용·유형·버전을 표기했다. 음성은 씬 번호와 역할을 표시했다. 생성 도구가 붙인 원본 파일명은 위 씬 기록에 남겼다.
- **최종 영상** — [광고_TravelMaker.mp4](광고_TravelMaker.mp4), **9.00초, 1600×900, 16:9, 30fps**, H.264 영상과 AAC 오디오. 5–9초에 브랜드명과 엔딩 문구가 보인다.
- **소재 출처** — 시각 요소는 ChatGPT 생성 이미지다. 음성은 Supertonic 3로 합성했고, 파도 소리는 신호 합성 효과음이다. 직접 촬영이나 유료 스톡을 사용하지 않았다.
- **영상 생성 도구 요건** — Runway에서는 업그레이드 안내로 생성에 이르지 못했다. Adobe Firefly는 영상 생성을 진행했으나 카메라 움직임이 의도보다 커 최종본에서 제외했다. 최종 영상의 해안 컷은 FFmpeg 이미지 확대 효과이므로 별도 영상 생성 도구 사용 요건은 최종본 기준으로 미충족이다.

## 작업 기록

- Travel Maker를 다음 단계와 연결할 여행지 추천 웹 서비스로 정했다.
- 씬의 역할을 탐색, 추천, 브랜드 노출로 나누고 2초·3초·4초로 배분했다.
- 노트북 탐색 화면과 여행지 추천 카드를 이미지로 생성하고 자막 공간을 확보했다.
- 가상의 해안 마을을 이미지로 생성한 뒤 영상 생성용 JPEG로 변환했다.
- Supertonic 3로 씬 2 추천 문장을 합성하고 2.12초에 배치했다.
- 기존 시안 마지막 씬에 엔딩 문구를 추가하고 씬 3 음성을 5.25초에 배치했다.
- Runway에서 업그레이드 안내를 확인하고 영상 생성 시도를 종료했다.
- Firefly의 해안 영상과 감속 편집본을 검토한 뒤 차분한 움직임을 위해 기존 ChatGPT 이미지 시안을 채택했다.
- ChatGPT로 해안 이미지의 여백을 넓힌 B안을 다시 생성해 A안과 비교했다.
- 채택한 시안을 최종 파일명으로 정리하고 해상도·재생 시간·오디오 트랙을 검증했다.
