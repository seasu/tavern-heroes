# Sprint Tavern 03 — v0.2.1

PO 試玩回饋：對桌出拳、獨立回合結果、文案酒館化、正確照片及資料來源、對戰飲酒動作、街屋美術。

- [x] 對手在上、玩家在下，底部控制不消失；回合結算需按繼續，暫停回合計時。
- [x] 五級酒館稱號、巡訪歷練及三語巡遊指南，不改存檔與規則；四種小遊戲不套用舊境界淨化力。
- [x] 物品文案改為虛擬收藏，取消未存在的實體優惠入口。
- [x] 23 間酒館的原創示意封面、Google Maps 查閱實景照片、QQTaro 及已核對政府門牌來源；不重製未授權照片。
- [x] 對戰去除動態黑霧及光彈，勝局以原立繪疊加舉杯動作、臉頰紅暈（依勝局比例累加），完成後顯示結算。
- [x] 六種建築風格、各式窗戶、立面、遮棚、招牌、屋頂與 63 棟酒館附近建築細節；道路、步行碰撞和既有世界座標不變。
- [x] 上一版整合桌機與手機 390×844 實際入口／出拳／店家卡／街景測試；[CI 通過](https://github.com/seasu/tavern-heroes/actions/runs/52937906113)、[截圖](https://github.com/seasu/tavern-heroes/actions/runs/52937906113/artifacts/18319120251)。
- [x] PO 暫緩發布，增加 15 種酒仙專屬掌型；對手掌朝下，移除底部自己頭像，放大對手立繪。
- [x] 新掌型、無底部頭像、放大立繪之整合瀏覽器試玩通過；[QA](https://github.com/seasu/tavern-heroes/actions/runs/52939082749)・[390×844 實拍](https://github.com/seasu/tavern-heroes/actions/runs/52939082749/artifacts/18319561550)。
- [x] PO 選擇再調整：遊戲類型移到頂部、房間式多重框線移除，底部指令與按鈕精簡，保留對手與玩家手勢。
- [x] 新版簡潔介面桌機、手機與出拳／猜拳／兩種其他玩法入口驗收；[QA](https://github.com/seasu/tavern-heroes/actions/runs/52941193187)・[390×844 截圖](https://github.com/seasu/tavern-heroes/actions/runs/52941193187/artifacts/18319537822)。
- [x] PO 選擇再調整：店名與星級獨立於置頂遊戲名稱，勝敗顆粒進度及獨立環形倒數。
- [x] 新 HUD 手機與桌機驗收：分離店名、計時器、雙側勝敗顆粒進度；真實出拳、勝局與確認停表測試。[QA](https://github.com/seasu/tavern-heroes/actions/runs/52942248118)・[390×844 截圖](https://github.com/seasu/tavern-heroes/actions/runs/52942248118/artifacts/18320391904)。
- [x] PO 2026-12-31 18:04（台灣時間）核准合併與正式發布，部署結果以 GitHub Actions Pages workflow 為準。

酒館、遊戲及角色均虛擬改編，不需要實際飲酒。實景圖片若獲得授權，可替換示意封面；Google Places API 不預先快取照片，且需要 API key、計費及署名。
