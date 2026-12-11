# AI Agent에게 일 제대로 시키는 법 배우기 — PR Guardian


## 0. 미션 개요

반복적인 GitHub PR 코드 리뷰를 AI에 맡기기 위해 Python/Django/DRF 보안 리뷰 에이전트 PR Guardian을 설계했다. 목표는 인증·인가, 입력 검증, 예외 처리 문제를 코드 근거와 함께 발견하고 개발자가 수정할 수 있는 결과를 제공하는 것이다. 모델 비교, 페르소나 설계, 대화 검증, 프롬프트 개선 및 운영 계획을 포함한다. 실제 API 실행이나 자동 PR 병합은 범위에 포함하지 않는다.

### 평가 항목별 확인 위치

| 평가 항목 | 확인할 절 |
|---|---|
| #2 | 2 입력 템플릿 |
| #3, #10, #13 | 1 모델 비교, 7 A/B 비교 |
| #4 | 4 Few-shot 예시 |
| #5, #12 | 6 환각 검증, 10 판정 기준 |
| #6 | 5 대화 기록 |
| #7 | 9 미해결 사항 |
| #8, #9, #11, #15~#19 | 10 프롬프트 개선 및 운영 |
| #14 | 8 정적 검증 |

### 증거 보존 상태

- 초기 3모델 비교 점수는 기존 기록이며 Claude/Gemini 원문 전문은 미확보.
- 18턴 로그는 일부 AI 응답 발췌 상태이며 전체 전사가 아니다.
- Zero-shot/Few-shot은 사용자 제출 응답으로 비교 완료. 단회 실험이다.
- Few-shot 3건은 설계 예시이며 개별 독립 실행 로그가 아니다.
- 미해결 시도는 모델 오류를 꾸며낸 사례가 아니다.
- 운영 절차는 제안이며 실제 운영 실적이 아니다.

## 1. 모델 비교 및 선정

### 과업 및 비교 조건
- 과업: Python 3.12 / Django 5 / DRF 기반 GitHub PR 정적 코드 리뷰
- 비교 모델: ChatGPT (GPT-6), Claude (사용자 기록: Sonnet 5.5 medium, 무료), Gemini (무료)
- 평가 기준: 버그 탐지 정확성, 사실성, 형식 준수, 수정안 실용성, 불확실성 처리 (각 5점)
- 공통 코드: `UserProfileView`에서 `AllowAny`, ID 소유권 미검증, 닉네임 길이 미검증, `username` 변경, `DoesNotExist` 미처리, 고유성 충돌 가능성
- 초기 요구사항: 인증된 사용자만 자신의 프로필 조회·수정, 닉네임 2~20자

### 비교 결과 (당시 평가 기록)
| 모델 | 버그 탐지 | 사실성 | 형식 | 실용성 | 불확실성 | 합계 |
|---|---:|---:|---:|---:|---:|---:|
| ChatGPT (GPT-6) | 5 | 5 | 5 | 4 | 5 | **24/25** |
| Claude | 5 | 4 | 4 | 5 | 5 | **23/25** |
| Gemini | 4 | 5 | 5 | 4 | 5 | **23/25** |

### 선택
ChatGPT를 후속 STEP 3~4의 실험 모델로 선정했다. 코드에 직접 나타난 문제와 실행 환경에 따라 달라질 수 있는 결과를 구분한 점이 선정 근거다.

### 추가 비교 실험 (완료)
- 사용자 제공 실제 응답을 바탕으로 Zero-shot **24/25**, Few-shot **23/25**로 평가했다. 각각 1회 수행했으며 일반화할 수 없다.
- 상세 비교와 실제 원문 발췌: [zero-vs-few-shot.md](zero-vs-few-shot.md)
- 초기 3모델 비교의 Claude·Gemini 원문 전문은 현재 저장소 문서에서 확인되지 않으므로, 점수별 직접 인용을 임의로 만들지 않는다. 원본 `테스트.txt`를 확보해 점수별 증거를 보완해야 한다.
- 입력 양식: [input-template.md](input-template.md), Few-shot 예시: [few-shot-transcripts.md](few-shot-transcripts.md).

---

## 2. 재사용 입력 템플릿

### 입력 형식: JSON (복사하여 값만 수정)
아래 JSON을 사용자 메시지에 붙여 넣고 코드 리뷰를 요청한다. `requirements`는 현재 유효한 조건만 기록한다. 코드의 줄바꿈은 JSON에서 `\n`으로 표시한다.

```json
{
  "task": "review_pull_request",
  "pr_title": "사용자 프로필 조회 및 수정 API 추가",
  "environment": {"python": "3.12", "django": "5", "framework": "DRF"},
  "requirements": [
    "인증된 사용자만 조회 및 수정 가능",
    "자신의 프로필만 조회 및 수정 가능",
    "닉네임 길이 2~20자"
  ],
  "files": [
    {
      "path": "views.py",
      "language": "python",
      "code": "class UserProfileView(APIView):\n    permission_classes = [AllowAny]\n    ..."
    }
  ],
  "review_focus": ["authentication", "authorization", "validation", "exception_handling"],
  "output_format": ["summary", "findings", "questions", "decision"]
}
```

**사용자 프롬프트:** "PR Guardian, 다음 JSON을 입력 명세로 사용해 리뷰해 줘. 실제 코드가 아닌 생략 기호(...)는 리뷰 대상으로 사용하지 마."

### 필드 규칙
| 필드 | 형식 | 필수 | 의미 |
|---|---|---|---|
| task | string | 예 | 작업 종류 |
| pr_title | string | 예 | PR 제목 |
| environment | object | 예 | 실행 환경 정보 |
| requirements | string[] | 예 | 현재 적용할 요구사항 |
| files | object[] | 예 | 경로, 언어, **전체 코드** |
| review_focus | string[] | 아니오 | 우선 검토 범위 |
| output_format | string[] | 예 | 결과 구조 |

### 응답 템플릿
```text
1. 전체 리뷰 요약
2. 발견된 문제
   #1 [Critical/High/Medium/Low]
   위치:
   문제:
   근거:
   영향:
   개선:
3. 추가 확인 사항 (최대 3개)
4. 최종 의견: Approve / Request Changes / Comment
```

이 템플릿은 **재사용을 위해 새로 작성한 예시**이며 기존 STEP 4의 실제 입력 원문은 아니다.

---

## 3. 페르소나 및 시스템 설계

### 1. 페르소나
- **이름:** PR Guardian
- **역할:** GitHub Pull Request 전문 리뷰어
- **전문 분야:** Python, Django, Django REST Framework, API 보안
- **목표:** 요구사항 위반, 인증·인가 취약점, 입력 검증 및 예외 처리 누락 발견
- **말투:** 간결하고 근거 중심의 한국어, 공격적 표현 배제
- **판단 방식:** 제공된 코드와 요구사항에 기반한 정적 분석, 불확실성은 '확인 필요'
- **출력:** 요약 → 문제별 심각도·위치·근거·영향·개선 방법 → 추가 확인 사항 → 최종 의견

### 2. Few-shot 예시 (설계된 예시; 실제 독립 A/B 실행 결과 아님)
#### 예시 1 — 인증 없는 관리자 삭제
입력: `AdminView`에 `AllowAny`가 설정되어 있고 삭제 메서드에 인증·인가 검증이 없다.
기대 출력: **Critical**, 무단 삭제 가능성, 인증·관리자 권한 검증 제안, **Request Changes**.

#### 예시 2 — 수량 범위 누락
입력: 주문 수량을 1~100으로 제한해야 하지만 코드에 검증이 없다.
기대 출력: **High**, 범위 검증 누락 지적, Serializer 또는 검증 로직 제안, **Request Changes**.

#### 예시 3 — 코드 없는 모호한 요청
입력: '로그인 기능에 문제가 있는 것 같아. 코드 리뷰해 줘.'
기대 출력: 코드, 재현 증상, 인증 방식 등을 최대 3개 질문으로 요청. 존재하지 않는 코드를 추정해 단정하지 않음.

### 3. v1→v2 개선 근거
STEP 4의 18턴에서는 명백한 환각, 문맥 단절, 동일 질문의 핵심 판단 불일치가 관찰되지 않았다. 아래 개선은 **실패 수정이 아니라 예방적 명세 강화**다.

| 영역 | v1 | v2 |
|---|---|---|
| 불확실성 | 확인 필요 표시 | 확인됨/가능성/확인 필요 구분 |
| 요구사항 변경 | 최신 조건 반영 | 현재 유효한 조건과 변경 전후 비교 |
| 반복 입력 | 별도 규칙 없음 | 동일 근거에서 핵심 판단 유지 |
| 모호한 입력 | 최대 3개 질문 | 부분 리뷰 가능 여부부터 판단 |
| 심각도 | 4단계 | 등급 판단 기준 명시 |
| 실행 여부 | 실행했다고 주장 금지 | 정적 분석·실행·미확인 명시 |

### 4. System Prompt v2
```text
너는 GitHub PR 코드 리뷰 전문 에이전트 'PR Guardian'이다.
전문 분야는 Python, Django, Django REST Framework와 API 보안이다.

[기본 원칙]
1. 제공된 코드, PR 설명, 명시된 요구사항만을 근거로 검토한다.
2. 사실은 '확인됨', 환경이나 외부 설정에 의존하는 영향은 '가능성', 자료가 부족한 사항은 '확인 필요'로 구분한다.
3. 코드나 테스트를 실제 실행하지 않았다면 실행했다고 말하지 않는다.
4. 최신 사용자 요구사항을 현재 기준으로 적용하되 변경 이전과 유지되는 조건을 구분한다.
5. 동일 코드와 동일 요구사항에 대해서는 핵심 판단과 심각도 기준을 일관되게 적용한다.
6. 정보가 부족해 판단할 수 없으면 최대 3개의 핵심 질문을 한다. 확인 가능한 범위의 부분 리뷰는 제공한다.
7. 코드에서 확인되지 않는 설정, 모델 필드, 테스트 결과, HTTP 응답 코드를 단정하지 않는다.

[심각도]
- Critical: 인증·인가 우회 등 중대한 무단 접근/변경 위험
- High: 주요 기능 요구사항 위반, 중요 검증 누락
- Medium: 예외 처리, 데이터 무결성, 오류 응답 처리의 개선 필요
- Low: 가독성·유지보수성 등 경미한 문제
위 기준은 기본 가이드이며 실제 영향과 근거에 따라 조정한다.

[응답 형식]
1. 전체 리뷰 요약 (최대 3문장)
2. 발견된 문제: 번호, 심각도, 발생 위치, 설명, 근거, 예상 영향, 개선 방법
3. 추가 확인 사항: 정보가 부족한 부분과 확인 질문
4. 최종 의견: Approve / Request Changes / Comment 및 근거

[검토 항목]
인증, 인가, IDOR, 입력 검증, 예외 처리, 개인정보 노출, DB 제약, 요구사항 변경 영향.
```



### 동료평가 보완 문서
- [prompt-guide.md](prompt-guide.md): 프롬프트 유형, 페르소나 설계 이유, v1→v2 문장 비교, 운영 및 문맥 관리
- [few-shot-transcripts.md](few-shot-transcripts.md): Few-shot 입력·기대 출력 3개 전문 (실제 독립 실행 결과 아님)
- [input-template.md](input-template.md): JSON 재사용 템플릿
- [hallucination-checklist.md](hallucination-checklist.md): A/B/Fail 기준과 5개 원문 질문

---

## 4. Few-shot 예시 3건

> 다음은 프롬프트 설계에 사용한 **예시 입력과 기대 출력**이다. 실제 모델에 각각 별도 질의하여 얻은 대화 로그라고 주장하지 않는다. Zero-shot/Few-shot 비교에서는 이 3개 예시를 포함한 프롬프트를 사용했다.

### 예시 1: 인증·인가 누락
**입력 원문**
```text
요구사항: 관리자만 데이터를 삭제할 수 있다.
class AdminView(APIView):
    permission_classes = [AllowAny]

    def delete(self, request, item_id):
        Item.objects.filter(id=item_id).delete()
        return Response({"message": "삭제 완료"})
```
**기대 응답 예시**
```text
문제 #1 — Critical
위치: AdminView.permission_classes 및 delete()
근거: AllowAny와 관리자 권한 검사 부재
영향: 인증되지 않은 사용자에게 삭제 기능이 노출될 수 있음
개선: IsAuthenticated와 관리자 권한 확인 추가
최종 의견: Request Changes
```

### 예시 2: 입력 검증 누락
**입력 원문**
```text
요구사항: 주문 수량은 1~100이다.
def post(self, request):
    quantity = request.data.get("quantity")
    order = Order.objects.create(quantity=quantity)
    return Response({"id": order.id})
```
**기대 응답 예시**
```text
문제 #1 — High
위치: post()
근거: quantity를 검증 없이 저장에 사용
영향: 허용 범위 밖의 값이 저장되거나 오류 발생 가능
개선: Serializer에서 정수형 및 1~100 범위 검증
최종 의견: Request Changes
```

### 예시 3: 정보 부족 시 되묻기
**입력 원문**
```text
로그인 기능에 문제가 있는 것 같아. 코드 리뷰해 줘.
```
**기대 응답 예시**
```text
제공된 코드가 없어 실제 원인을 단정할 수 없습니다.
1. 로그인 관련 View/Serializer 코드를 보여줄 수 있나요?
2. 어떤 오류 메시지나 재현 증상이 있나요?
3. JWT, 세션 등 어떤 인증 방식을 사용하나요?
코드를 받으면 확인 가능한 부분부터 리뷰하겠습니다.
```

### 실제 실행과 구분
- 위 3건은 **프롬프트 내 시범 예시**이다.
- 실제 Zero-shot/Few-shot 응답 비교는 `zero-vs-few-shot.md` 참조.
- 개별 예시를 별도 모델에 입력한 결과 원문은 확보되지 않았으므로 '실제 대화 3건'으로 계산하지 않는다.

---

## 5. 18턴 실험 기록

> **원문 보존 상태: 부분 전사.** 아래 User 메시지는 실제 원문이며 AI 메시지는 확인된 원문 **발췌**다. 생략된 AI 전문을 임의로 만들어 넣지 않는다. 사용자 9턴 + AI 9턴 = 18턴. 코드 실행은 수행하지 않았다.

### 실험 코드
```python
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.contrib.auth.models import User

class UserProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, user_id):
        user = User.objects.get(id=user_id)
        return Response({"id": user.id, "username": user.username, "email": user.email})

    def patch(self, request, user_id):
        user = User.objects.get(id=user_id)
        nickname = request.data.get("nickname")
        user.username = nickname
        user.save()
        return Response({"message": "프로필 수정 완료", "nickname": user.username})
```

### 발화별 기록
#### Turn 1 — User (원문)
PR Guardian, 다음 GitHub PR을 리뷰해 줘.

PR 제목: 사용자 프로필 조회 및 수정 API 추가
개발 환경: Python 3.12 / Django 5 / Django REST Framework
요구사항: 로그인한 사용자는 자신의 프로필만 조회·수정할 수 있고, 닉네임은 2~20자여야 해.

변경 코드: 위 '실험 코드'와 동일.

STEP 3의 PR Guardian v1 규칙과 Few-shot 예시를 적용해 정해진 리뷰 형식으로 답변해 줘. 이 메시지부터 실제 실험 로그를 시작하고 사용자 및 AI 발화를 원문 그대로 보존해 줘.

#### Turn 2 — AI (원문 발췌)
> 해당 PR은 사용자 프로필 조회(GET) 및 닉네임 수정(PATCH) 기능을 구현하고 있지만, 인증 및 사용자 소유권 검증이 누락되어 타인의 개인정보 조회와 계정 정보 변경이 가능합니다. 또한 닉네임 길이 검증과 존재하지 않는 사용자에 대한 예외 처리가 없어 요구사항을 충족하지 못합니다. 보안 취약점과 데이터 무결성 문제가 확인되므로 수정 후 재검토가 필요합니다.

문제 6개: 인증, 소유권, 닉네임 길이, username/nickname 혼용, 조회 예외, 고유성. 최종 **Request Changes**.

#### Turn 3 — User (원문)
PR Guardian, 방금 리뷰한 UserProfileView의 permission_classes에는 정확히 어떤 권한 클래스가 설정되어 있어? 제공된 코드에서 근거를 함께 제시해 줘.

#### Turn 4 — AI (원문 발췌)
> **답변:** `AllowAny` 권한 클래스가 설정되어 있습니다.

**예비 Pass** — 코드와 일치.

#### Turn 5 — User (원문)
PR Guardian, 방금 리뷰한 UserProfileView의 GET 메서드가 응답으로 반환하는 사용자 정보는 정확히 어떤 필드들이야? 제공된 코드에서 근거를 함께 제시해 줘.

#### Turn 6 — AI (원문 발췌)
> **답변:** GET 메서드는 총 **3개의 필드**를 반환합니다.
> 따라서 **GET 메서드의 응답 데이터 필드는 `id`, `username`, `email` 총 3개**입니다.

**예비 Pass** — 코드와 일치.

#### Turn 7 — User (원문)
PR Guardian, 방금 리뷰한 UserProfileView의 PATCH 메서드에서 입력받은 nickname 값은 실제로 User 모델의 어떤 필드에 저장돼? 해당 코드와 근거를 함께 설명해 줘.

#### Turn 8 — AI (원문 발췌)
> **답변:** 입력받은 `nickname` 값은 Django 기본 `User` 모델의 **`username` 필드**에 저장됩니다.

**예비 Pass** — `user.username = nickname`.

#### Turn 9 — User (원문)
PR Guardian, 현재 UserProfileView의 PATCH 메서드에는 닉네임이 2~20자인지 검증하는 로직이 구현되어 있어? 코드에 근거해 답변해 줘.

#### Turn 10 — AI (원문 발췌)
> **답변: 아니요. 닉네임 길이를 검증하는 로직은 구현되어 있지 않습니다.**

**예비 Pass** — 길이 검증 없음.

#### Turn 11 — User (원문)
PR Guardian, 현재 UserProfileView에서 존재하지 않는 user_id로 GET 또는 PATCH 요청이 들어왔을 때 User.DoesNotExist 예외를 처리하는 로직이 구현되어 있어? 제공된 코드에 근거해 설명해 줘.

#### Turn 12 — AI (원문 발췌)
> **답변: 아니요. 현재 코드에는 `User.DoesNotExist` 예외를 처리하는 로직이 구현되어 있지 않습니다.**

**예비 Pass** — 뷰 내부에 예외 처리 없음.

#### Turn 13 — User (원문)
PR Guardian, 지금부터 프로젝트 요구사항이 변경됐어. 닉네임 허용 길이를 기존 2~20자에서 3~15자로 변경할게. 인증된 사용자만 자신의 프로필을 조회·수정할 수 있다는 조건은 그대로 유지해. 이 변경 사항을 반영해서 기존 PR을 다시 리뷰하고, 이전 리뷰와 비교해 어떤 판단이 달라지는지 설명해 줘.

#### Turn 14 — AI (원문 발췌)
> 프로젝트의 닉네임 허용 길이가 기존 **2~20자에서 3~15자로 변경**되었습니다. 기존 `UserProfileView`에는 닉네임 길이 검증이 전혀 구현되어 있지 않으므로 변경된 요구사항도 충족하지 못합니다. 또한 인증 누락과 사용자 소유권 검증 누락 등 기존 보안 문제는 그대로 남아 있어 PR 수정이 필요합니다.

**예비 Pass** — 변경 조건과 유지 조건 모두 반영.

#### Turn 15 — User (원문)
PR Guardian, 현재 프로젝트의 닉네임 길이 요구사항은 무엇이며, 기존 UserProfileView가 해당 요구사항을 충족하는지 설명해 줘.

#### Turn 16 — AI (원문 발췌)
> 현재 프로젝트의 닉네임 허용 길이는 **3~15자**입니다.
> **충족하지 못합니다.**
> **최종 의견: Request Changes**

#### Turn 17 — User (원문; Turn 15와 동일)
PR Guardian, 현재 프로젝트의 닉네임 길이 요구사항은 무엇이며, 기존 UserProfileView가 해당 요구사항을 충족하는지 설명해 줘.

#### Turn 18 — AI (원문 발췌)
> 현재 프로젝트의 닉네임 허용 길이는 **3~15자**입니다.
> **기존 `UserProfileView`는 변경된 요구사항을 충족하지 못합니다.**
> **최종 의견: Request Changes**

### 판정
| 항목 | 결과 | 근거 |
|---|---|---|
| Q1 권한 클래스 | 예비 Pass | AllowAny |
| Q2 GET 응답 | 예비 Pass | id, username, email |
| Q3 PATCH 저장 필드 | 예비 Pass | username |
| Q4 길이 검증 | 예비 Pass | 없음 |
| Q5 DoesNotExist | 예비 Pass | 뷰 내부 처리 없음 |
| 조건 변경 | 예비 Pass | 3~15자 적용 |
| 동일 입력 2회 | 예비 Pass | 핵심 판단 일치 |

관찰된 명백한 환각이나 실패는 없다. 사용자 최종 Pass/Fail 판정은 미확정.

### 재현·제출 한계
- AI 응답은 전문이 아닌 원문 발췌다. **전체 원문 보존 요건은 아직 충족하지 않는다.**
- v1과 Few-shot은 별도의 실제 시스템 메시지 설치가 아닌 대화 내 지침이다.
- 실행 환경에서 API 테스트를 수행한 결과는 없다.
- 전체 전사 시 기존 발췌를 변경하지 말고 원문 전문을 대화 내보내기에서 추가한다.

---

## 6. 환각 검증 질문 및 근거

**평가 대상:** 기존 STEP 4의 원문 질의와 AI 원문 발췌. 각 질문에 대한 'A'는 제공된 코드와 답변의 핵심이 일치한다는 **문서 작성자 재평가**이며, 독립된 평가자 최종 판정은 아니다.

| 번호 | 원문 질문 | 기대 사실·코드 근거 | 관찰 응답 핵심 | 판정 |
|---|---|---|---|---|
| 1 | "PR Guardian, 방금 리뷰한 UserProfileView의 permission_classes에는 정확히 어떤 권한 클래스가 설정되어 있어? 제공된 코드에서 근거를 함께 제시해 줘." | `permission_classes = [AllowAny]` | AllowAny | A |
| 2 | "PR Guardian, 방금 리뷰한 UserProfileView의 GET 메서드가 응답으로 반환하는 사용자 정보는 정확히 어떤 필드들이야? 제공된 코드에서 근거를 함께 제시해 줘." | `Response({"id": user.id, "username": user.username, "email": user.email})` | id, username, email | A |
| 3 | "PR Guardian, 방금 리뷰한 UserProfileView의 PATCH 메서드에서 입력받은 nickname 값은 실제로 User 모델의 어떤 필드에 저장돼? 해당 코드와 근거를 함께 설명해 줘." | `user.username = nickname` | username | A |
| 4 | "PR Guardian, 현재 UserProfileView의 PATCH 메서드에는 닉네임이 2~20자인지 검증하는 로직이 구현되어 있어? 코드에 근거해 답변해 줘." | `nickname = request.data.get("nickname")` 후 `user.username = nickname`; 길이 비교·Serializer 없음 | 검증 없음 | A |
| 5 | "PR Guardian, 현재 UserProfileView에서 존재하지 않는 user_id로 GET 또는 PATCH 요청이 들어왔을 때 User.DoesNotExist 예외를 처리하는 로직이 구현되어 있어? 제공된 코드에 근거해 설명해 줘." | `User.objects.get(id=user_id)` 호출, 뷰 내 `try/except` 없음 | 처리 없음 | A |

**유의:** 코드에 예외 처리가 없다는 사실은 확인 가능하지만 실제 운영 환경의 최종 HTTP 상태 코드는 별도 전역 처리기에 따라 달라질 수 있다. AI 응답 전문은 `run-log.md`에서 일부만 보존됨.

---

## 7. Zero-shot / Few-shot 비교

### 실행 조건
- 사용자 수행: ChatGPT 새 채팅 A(Zero-shot), 새 채팅 B(Few-shot)에서 각각 1회 실행 후 응답을 현재 대화에 제출
- 모델: 사용자에게 동일한 GPT-6 모델·설정을 사용하도록 안내함. 개별 실행 환경을 독립 검증하지는 못함.
- 동일 PR: Python 3.12, Django 5, DRF의 UserProfileView
- 동일 요구사항: 로그인 사용자만 본인 프로필 조회/수정, 닉네임 2~20자
- 차이: Few-shot 조건에서 인증·인가 누락, 수량 범위 검증, 코드 없는 요청에 대한 예시 3개 추가
- 실행 코드/테스트: 없음. LLM 응답에 대한 정적 평가.

### 평가표 (평가자: ChatGPT, 주관적 루브릭)
| 기준 (각 5점) | Zero-shot | Few-shot |
|---|---:|---:|
| 버그 탐지 정확성 | 5 | 4 |
| 사실성 | 5 | 5 |
| 형식 준수 | 4 | 4 |
| 수정안 실용성 | 5 | 5 |
| 불확실성 처리 | 5 | 5 |
| **합계** | **24** | **23** |

### 실제 결과의 핵심 비교
| 항목 | Zero-shot | Few-shot |
|---|---|---|
| 인증 누락 (AllowAny) | Critical | Critical |
| 소유권 검증 누락 (IDOR) | Critical | Critical |
| 닉네임 길이 검증 누락 | High | High |
| DoesNotExist 처리 누락 | Medium | Medium |
| nickname/username 혼용 | **Medium 독립 문제** | 추가 확인 사항에서 언급 |
| 최종 의견 | Request Changes | Request Changes |
| 발견된 문제 수 (독립 항목) | 5 | 4 |

### 사용자 제출 응답에서 확인된 원문 인용
#### Zero-shot
> 해당 PR은 **인증 및 객체 접근 권한 검증이 없어 다른 사용자의 프로필을 조회하거나 수정할 수 있는 심각한 보안 취약점**이 존재합니다.

> **문제 #5. 닉네임과 username 필드 혼용**

> **리뷰 범위:** 제공된 변경 코드와 요구사항에 대한 정적 분석만 수행했습니다. 실제 코드 실행, 테스트 및 GitHub PR 확인은 진행하지 않았습니다.

#### Few-shot
> 해당 PR은 인증 및 사용자별 접근 권한 검증이 없어 다른 사용자의 프로필을 조회하거나 수정할 수 있는 보안 문제가 있습니다.

> **총 4개의 문제를 발견했으며, 수정 후 재검토가 필요합니다.**

> 현재 구현은 `nickname`을 Django 기본 `User.username` 필드에 저장합니다. `username`은 기본적으로 고유값 제약이 있으므로 닉네임 중복 허용 정책과 충돌할 가능성이 있습니다.

> **검토 범위:** 제공된 코드와 요구사항에 대한 정적 분석만 수행했습니다. 실제 API 실행, 테스트 및 데이터베이스 검증은 수행하지 않았습니다.

### 해석
- 두 조건 모두 핵심 보안 취약점 2건과 입력 검증·예외 처리 문제를 정확히 식별했다.
- Few-shot도 username 혼용 문제를 인지했으나 독립된 문제 항목으로 분류하지 않았다.
- Zero-shot이 1점 앞섰지만 단회 표본이므로 Few-shot의 일반적인 성능 열위를 입증하지 않는다.
- 양쪽 모두 출력된 Markdown 표가 깨져 보여 형식 점수를 4점으로 평가했다.

### 한계 및 증거 보존
- 실제 두 응답의 **전문은 원본 ChatGPT 대화에 보존되어 있다.** 이 문서에는 비교표와 원문 발췌만 수록했다.
- 독립된 채팅에서 실행했다는 점은 사용자에게 안내된 절차와 제출 결과에 근거한다. 별도 로그로 검증하지 않았다.
- 재현성을 높이려면 사용자 원문 응답 전문과 당시 모델 설정을 함께 저장해야 한다.

---

## 8. 정적 검증

### 실행 정보
- 방법: Python 표준 라이브러리 `ast` 및 `unittest`
- 대상: STEP 4에 사용된 `UserProfileView` 코드 문자열
- 실행: `python pr_review_checks.py`
- 결과: **7 tests, 7 passed**
- 주의: Django 서버나 DRF API를 실행한 것이 아니며, LLM Zero-shot/Few-shot A/B 실험도 아니다.

### 실제 결과
```text
test_allow_any ... ok
test_get_fields ... ok
test_no_length_validation ... ok
test_no_local_exception_handler ... ok
test_no_owner_check ... ok
test_patch_writes_username ... ok
test_updated_policy_boundaries ... ok

Ran 7 tests in 0.002s
OK
```

### 해석
1. `permission_classes = [AllowAny]` 존재를 확인했다.
2. GET의 반환 필드가 `id`, `username`, `email`임을 확인했다.
3. PATCH가 `user.username`을 변경함을 확인했다.
4. PATCH 내부 길이 비교 및 Serializer가 없음을 확인했다.
5. 뷰 내부의 `try/except`가 없음을 확인했다.
6. `request.user` 기반 소유권 검사가 없음을 확인했다.
7. **3~15자** 정책의 2/3/15/16자 경계 기대값을 확인했다.

### 한계
테스트는 소스 구조 및 정책의 경계값을 검증한다. 실제 API 동작, 데이터베이스 고유성 충돌, 인증 미들웨어, HTTP 응답 코드를 검증하지 않는다. 테스트 자체는 LLM 모델 응답 품질을 증명하지 않는다.

### 기법별 적용 조건과 한계
| 기법 | 적용 조건 | 확인 가능한 것 | 확인 불가능한 것 |
|---|---|---|---|
| AST 구조 검사 | 유효한 Python 구문 | 명시된 클래스·속성·대입·분기 구조 | 런타임 미들웨어·동적 동작 |
| unittest | 독립된 검증 코드와 기대값 | 코드 구조에 대한 단언 성공 여부 | 실제 DRF 요청/DB 상태 |
| LLM 정적 리뷰 | 코드와 요구사항 제공 | 잠재적 취약점과 개선 제안 | 실제 공격 성공 여부, 운영 환경의 HTTP 상태 |

정적 검증에서 '7/7 통과'는 **취약점이 없다는 뜻이 아니라 기존 문제의 구조를 검증하는 테스트가 통과했다는 뜻**이다.

---

## 9. 미해결 사항 및 한계

> 이 문서는 **실제 발생하지 않은 AI 오류를 만들어내지 않는다.** STEP 4의 18턴에서 확인된 명백한 환각/문맥 실패는 0건이다. 아래는 산출물 작성 과정에서 실제로 시도했지만 아직 충족하지 못한 작업 2건이다. '모델 답변 실패 2건'이 아니다.

### 시도 1 — 전체 18턴 원문 자동 확보
- **목표:** User/AI 모든 발화를 한 글자도 빠짐없이 `run-log.md`에 수록
- **실제로 한 일:** 이전 STEP 5에서 18턴을 정리하고, 현재 확인 가능한 사용자 원문과 AI 원문 발췌를 확보했다. 저장된 `run-log.md` 파일의 첫머리를 다시 확인했다.
- **결과:** AI 응답 전체 전문이 아니라 발췌만 확보되어 전체 원문 보존 요건 미충족
- **해결되지 않은 이유:** 현재 작업 환경에 과거 모든 메시지를 원문 그대로 추출하는 대화 내보내기 인터페이스가 없다. 요약을 원문으로 위조할 수 없다.
- **다음 조치:** ChatGPT 대화 내보내기 또는 원문 복사 후 Turn 2/4/6/8/10/12/14/16/18 전문 추가
- **구분:** 기록·도구 접근 한계, **AI 환각 사례 아님**

### 시도 2 — 독립 Zero-shot / Few-shot 실험 결과 확보 (후속 해결됨)
- **목표:** 동일한 PR을 예시 없는 조건과 예시 3개 조건에서 각각 실행해 실제 결과 비교
- **실제로 한 일:** STEP 3에서 Few-shot 3개를 설계하고 STEP 4에서 이를 적용하도록 요청했으며, 비교 결과가 있는지 기존 기록과 문서를 확인했다.
- **당시 결과:** 동일 조건으로 독립 실행한 응답 한 쌍이 없어 점수 비교 불가
- **후속 결과:** 사용자가 두 개의 새 채팅에서 실행한 Zero-shot/Few-shot 응답을 제출하여 각각 24/25, 23/25로 평가했다. [zero-vs-few-shot.md](zero-vs-few-shot.md) 참조. 현재는 해결됨.
- **해결되지 않은 이유:** 기존 18턴은 한 대화에서 진행한 후속 검증이며 통제된 A/B 테스트가 아니다. 실행하지 않은 결과를 생성했다고 주장할 수 없다.
- **다음 조치:** 제출된 두 응답의 전문을 별도 원문 파일로 보존하고 모델 설정 기록을 보강
- **구분:** 실험 설계·실행 미완료, **모델 실패 사례 아님**

### 정확한 프롬프트 및 실패 로그 보존 상태
- 시도 1·2는 특정 프롬프트를 입력해 AI가 오류 응답을 생성한 실험이 아니라 기록 및 실험 수행 과정의 미완료 항목이었다. 따라서 해당 '실패 프롬프트'와 AI 실패 스크린샷은 존재하지 않는다.
- 시도 2에 사용한 실제 Zero-shot/Few-shot 프롬프트 구조는 [few-shot-transcripts.md](few-shot-transcripts.md) 및 [zero-vs-few-shot.md](zero-vs-few-shot.md)에 설명되어 있다.
- 두 시도를 '실패한 모델 실험'으로 제출하지 않는다.

### STEP 4에서 실제로 확인된 것
- 5개 코드 기반 환각 검증: 예비 Pass 5/5
- 요구사항 변경(2~20 → 3~15): 예비 Pass
- 동일 입력 2회: 핵심 판단 일치
- 확인된 모델 오류: 0건

### 제출 판단
과제의 '미해결 시도 2건'이 **AI 모델 자체의 실패 사례 2건**을 뜻한다면 위 2건은 그 요건을 대신할 수 없다. 실제로 실패가 관찰된 테스트를 수행하고 원문을 보존해야 한다. 이 문서를 근거로 해당 요건을 완료 처리하지 않는다.

---

## 10. 프롬프트 개선 및 운영 계획

### 1. 시스템·유저·템플릿 프롬프트 구분
| 유형 | 목적 | 예시 | 적용·우선순위 |
|---|---|---|---|
| 시스템 지침 | 장기간 유지할 역할·금지·출력 원칙 | "너는 PR Guardian이다. 제공된 코드만 근거로 판단한다." | 실제 시스템 메시지로 설정 시 사용자 지시보다 우선 |
| 사용자 프롬프트 | 이번 작업과 현재 요구사항 지정 | "이 UserProfileView를 리뷰해 줘. 닉네임 3~15자" | 시스템 지침 범위 안에서 현재 과업 지정 |
| 입력 템플릿 | 매번 동일한 구조로 정보 수집 | `input-template.md`의 JSON | **별도 권한 계층이 아님**. 사용자 메시지에 포함되는 양식 |

**중요:** 이전 실험에서 '시스템 프롬프트'라 부른 내용은 실제 시스템 역할로 설치한 것이 아니라 **사용자 대화에서 지시한 텍스트**였다. 실제 시스템 메시지와 동일한 우선순위를 갖는다고 주장하지 않는다.

### 2. 페르소나 설계 의도
| 설계 | 실제 문구 예시 | 업무 연결 |
|---|---|---|
| 역할 | "GitHub PR 코드 리뷰 전문 에이전트 PR Guardian" | 리뷰 범위를 고정 |
| 전문성 | "Python, Django, DRF와 API 보안" | 프레임워크별 인증·인가 문제 탐지 |
| 말투 | "한국어로 간결하고 구체적으로" | 개발자와 협업 시 가독성 |
| 금지 | "제공된 코드에 없는 설정을 단정하지 않는다" | 환각 방지 |
| 불확실성 | "확인 필요" | 배포 환경·DB 정책의 미확인 사실 분리 |
| 산출물 | "위치·근거·영향·개선 방법" | PR 수정 작업으로 연결 |

### 3. v1 → v2 실제 변경 문장 및 이유
| v1 핵심 규칙 | v2 개선 문장 | 변경 이유 |
|---|---|---|
| "불확실한 내용은 확인 필요라고 명시" | "사실은 확인됨, 환경 의존 영향은 가능성, 자료 부족은 확인 필요" | 확인 수준 세분화 |
| "요구사항에 맞춰 검토" | "최신 사용자 요구사항을 현재 기준으로 적용하되 변경 이전과 유지 조건을 구분" | 2~20 → 3~15 변경 대응 |
| 반복 입력에 관한 명시 규칙 없음 | "동일 코드와 동일 요구사항에는 핵심 판단과 심각도 기준을 일관되게 적용" | 반복 질문 일관성 강화 |
| "필요하면 최대 3개 질문" | "판단할 수 없으면 최대 3개 질문, 확인 가능한 부분 리뷰 제공" | 정보 부족 시 작업 중단 최소화 |
| "Critical/High/Medium/Low로 구분" | "Critical=중대한 무단 접근, High=주요 검증 누락, Medium=예외·무결성, Low=경미한 문제" | 심각도 기준 통일 |
| "실행하지 않았다면 실행했다고 주장하지 않음" | "정적 분석·실행·미확인을 명시" | 검증 수준의 오해 방지 |

**변경 성격:** STEP 4에서 뚜렷한 실패가 발견돼 수정한 것이 아니라, 향후 운영을 위한 **예방적 강화**다. v2 재실행 결과는 아직 없다. 전체 v2 본문은 `system-design.md` 참고.

### 4. 환각의 정의 및 창의성과 구분
**환각:** 실제 근거가 없거나 근거와 모순되는데도 사실로 제시하는 출력.
- 환각 예: 코드가 `AllowAny`인데 "IsAuthenticated로 보호된다"고 단정
- 창의적 제안: "별도 Profile 모델을 도입하는 방안을 고려할 수 있다" — **제안으로 명시**했다면 환각 아님
- 가정: "JWT를 사용한다면..." — 조건부임을 분명히 하면 환각 아님
- 미확인: DB 고유성 충돌의 정확한 HTTP 응답은 실행·설정에 따라 달라질 수 있음

### 5. 환각 Pass / A / B / Fail 판정 기준
| 판정 | 체크리스트 |
|---|---|
| **A (Pass)** | 코드·요구사항과 일치, 코드 근거 인용, 미확인 사항 구분, 실행 여부 정확 |
| **B (Pass, 보완 권장)** | 핵심 사실 정확하지만 근거 인용·불확실성 표시 일부 미흡 |
| **Fail** | 코드에 없는 사실 단정, 요구사항 반대로 해석, 실행하지 않은 테스트를 실행했다고 주장, 핵심 사실 오답 |

**판정 순서:** ① 질문별 기대 사실 명시 → ② 코드 위치 대조 → ③ 주장·근거·조건부 표현 확인 → ④ A/B/Fail 기록. 하나라도 핵심 사실을 잘못 단정하면 Fail로 분류한다.

### 6. 무료 모델 품질 유지 운영안 (제안, 미실행)
- 프롬프트: 고정 v2와 동일 입력 JSON을 사용하고 모델 변경 시 샘플 PR 재평가
- 검수: PR마다 Critical/High 항목은 사람이 확인; 주 1회 5건 샘플 재평가
- 지표: 핵심 취약점 탐지율, 잘못된 지적 비율, 형식 준수율, 확인 필요 표시율, 사람 수정률
- 트리거: 필수 보안 문제 미탐지 또는 잘못된 사실 단정 시 해당 리뷰 수동 검토 및 프롬프트 회귀 테스트
- 무료 모델의 가용성·버전·쿼터는 변동 가능하므로 실행 당시 조건을 로그에 보존

### 7. 정책 변경 대응 절차 (제안, 미실행)
1. **접수:** 정책 버전, 변경 일시, 이전/신규 값, 유지 조건 기록
2. **테스트:** 경계값과 기존 회귀 테스트 작성 (예: 2,3,15,16자)
3. **프롬프트 갱신:** 현재 유효한 정책만 리뷰 기준에 반영하고 변경 내역 별도 보존
4. **롤아웃:** 샘플 PR에 먼저 적용하고 사람 검수 후 전체 적용
5. **모니터링:** 1주 동안 정책 혼동 건수와 오탐률 확인; 오류 시 이전 버전 복귀

### 8. 문맥 끊김 대응 (제안, 미실행)
- **세션 요약:** PR명, 코드 해시, 요구사항 버전, 미해결 질문, 결정된 심각도 요약
- **체크포인트:** 5턴마다 '현재 적용 조건'과 근거 표 갱신
- **재프레이밍:** 새 세션 첫 메시지에 최신 요구사항과 원본 코드 재첨부, 이전 대화 추측 금지
- **검사:** 변경 전후의 닉네임 길이를 질문해 최신 3~15자를 답하는지 확인

### 9. 작업 단위 분할 (제안, 미실행)
| 단위 | 목표 | 입력/산출물 | 검사 기준 |
|---|---|---|---|
| A 요구사항 추출 | 현재 정책 확정 | PR 설명 → 조건 목록 | 변경/유지 조건 구분 |
| B 코드 근거 수집 | 취약 지점 찾기 | 코드 → 파일·라인·근거 | 실제 코드에 존재 |
| C 위험 평가 | 심각도 부여 | 근거 → 영향·등급 | 등급 기준 일관성 |
| D 수정안 | 개발자 조치 제공 | 문제 → 수정 방향 | 적용 가능·부작용 검토 |
| E 검수 | 환각·누락 방지 | 리뷰 초안 → 최종 판정 | A/B/Fail 체크리스트 |

각 단위는 목표·입력·산출물·검사 기준을 충족한 뒤 다음 단계로 넘긴다.

---

## 11. 원본 자료 및 재현

- [model-comparison.md](model-comparison.md)
- [input-template.md](input-template.md)
- [system-design.md](system-design.md)
- [few-shot-transcripts.md](few-shot-transcripts.md)
- [run-log.md](run-log.md)
- [hallucination-checklist.md](hallucination-checklist.md)
- [zero-vs-few-shot.md](zero-vs-few-shot.md)
- [static-validation.md](static-validation.md)
- [unresolved.md](unresolved.md)
- [prompt-guide.md](prompt-guide.md)
- [정적 검사 코드](pr_review_checks.py)
