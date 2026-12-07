# CraftsMan Mobile

CraftsMan 스타일의 전기 실습 게임을 모바일 웹으로 새로 만드는 프로젝트입니다.

## GitHub에 올리는 방법 (명령어 불필요)
1. GitHub에서 만든 `CraftsManMobile` 저장소를 엽니다.
2. **Add file → Upload files**를 누릅니다.
3. 이 압축 파일을 PC에서 풀고, 안에 있는 `index.html`, `style.css`, `app.js`, `manifest.json`, `README.md`를 업로드 영역으로 끌어 놓습니다.
4. 아래 **Commit changes**를 누릅니다.
5. 저장소의 **Settings → Pages**로 이동합니다.
6. Build and deployment에서 **Deploy from a branch**를 선택합니다.
7. Branch는 `main`, 폴더는 `/ (root)`로 선택하고 **Save**를 누릅니다.
8. 잠시 후 Pages 화면에 표시되는 주소로 접속하면 게임이 실행됩니다.

## 현재 포함된 기능
- 모바일 화면 대응 작업판
- 램프, 스위치, 콘센트, 차단기, 릴레이, 모터, 단자대, 전선 배치
- 부품 선택 및 드래그 이동
- 전선 연결(두 지점을 차례로 터치)
- 삭제, 초기화, 실행 취소, 다시 실행

## 개발 단계
이것은 첫 번째 작동 확인용 프로토타입입니다. 원작의 모든 부품, 회로 동작, 시험 모드, 저장/불러오기, PLC 기능은 아직 구현되어 있지 않습니다. 원작 파일과 사용 권한이 확인된 자료를 바탕으로 기능을 차례로 추가합니다.
