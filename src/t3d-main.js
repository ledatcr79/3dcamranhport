/* =====================================================================
   NỘI DUNG TOUR — sửa ở đây khi có thông tin thật của cảng.
   Toạ độ mét trên mặt bằng: x = hướng đông, z = hướng bắc.
   ===================================================================== */
/* 3 khu tham quan chính, hiện ở màn hình chọn khu sau khi nhập tên */
const WH = SITE.wharfE, WW = SITE.wharfW;
const FOCUS = [
  { id: "van-phong", title: "Văn phòng làm việc", desc: "Trên trục đường chính Nguyễn Trọng Kỷ, cách cổng cảng khoảng 300 m.",
    spawn: OFF(12, -5), heading: Math.atan2(SITE.officeN[0], SITE.officeN[1]), shot: { pos: [OFF(30, -70)[0], 38, OFF(30, -70)[1]], look: [OFF(-10, 30)[0], 4, OFF(-10, 30)[1]] } },
  { id: "kho-bai", title: "Kho bãi", desc: "Qua cổng là Nhà kho, trạm cân, Kho bãi Dacinco, bãi đá Hóa An, Bãi dăm gỗ Khánh Hưng và Bãi đá Thanh Sang.",
    spawn: [-8, -45], heading: -Math.PI / 2, shot: { pos: [70, 70, 10], look: [-90, 0, -170] } },
  { id: "cau-cang", title: "Cầu cảng", desc: "Cuối đường ra cầu cảng, khoảng 900 m từ cổng: Bến 3 vạn và Bến 5 vạn.",
    spawn: [-60, -922], heading: Math.PI, shot: { pos: [210, 55, -830], look: [-40, 0, -960] } }
];
/* các vùng gắn nhãn khi nhân vật đi vào (vùng đầu tiên khớp sẽ được dùng) */
const ZONES = [
  { id: "cong", group: "kho-bai", kicker: "Cổng cảng", title: "Cổng Cảng Cam Ranh", rect: [-25, 25, -14, 16],
    caption: "Cổng cảng nằm ngay trên đường Nguyễn Trọng Kỷ, kiểm soát người và phương tiện ra vào. Qua cổng là đường ra cầu cảng, hai bên là các kho bãi." },
  { id: "van-phong", group: "van-phong", kicker: "Khu văn phòng làm việc", title: "Văn phòng Cảng Cam Ranh", poly: SITE.office,
    caption: "Văn phòng làm việc nằm trên trục đường chính Nguyễn Trọng Kỷ, cách cổng cảng khoảng 300 m. Đây là nơi làm việc của ban giám đốc, các phòng ban và đón tiếp đối tác." },
  { id: "duong", kicker: "Trục đường chính", title: "Đường Nguyễn Trọng Kỷ", line: SITE.ntk, w: 16,
    caption: "Từ văn phòng đi dọc đường Nguyễn Trọng Kỷ khoảng 300 m là tới cổng cảng." },
  { id: "tram-can", group: "kho-bai", kicker: "Khu nhà kho", title: "Trạm cân", rect: [-36, -4, -228, -199],
    caption: "Xe hàng qua trạm cân để xác định khối lượng trước khi vào kho bãi hoặc xuống tàu." },
  { id: "nha-kho", group: "kho-bai", kicker: "Khu kho bãi", title: "KHO K3, K4", poly: SITE.nhaKho,
    caption: "Hai dãy nhà kho mái che ngay sau cổng cảng, dành cho hàng bao, hàng kiện cần tránh mưa nắng." },
  { id: "dam-go", group: "kho-bai", kicker: "Khu kho bãi", title: "Công ty Chế biến Dăm gỗ Đại Thắng", rect: [-300, -128, -450, -278],
    caption: "Bãi dăm của Công ty Chế biến Dăm gỗ Đại Thắng: xưởng băm mái xanh, băng tải đổ dăm lên bãi, sàn nâng đổ dăm từ xe thùng cao." },
  { id: "dacinco", group: "kho-bai", kicker: "Khu kho bãi", title: "Kho bãi Dacinco", poly: SITE.dacinco,
    caption: "Bãi chứa hàng hóa, thiết bị và container, có hàng rào và cây xanh dọc đường." },
  { id: "hoa-an", group: "kho-bai", kicker: "Khu kho bãi", title: "Bãi đá Hóa An", poly: SITE.hoaAn,
    caption: "Bãi tập kết đá, nằm sát mép nước phía tây đường ra cầu cảng." },
  { id: "ttkt", group: "cau-cang", kicker: "Khu cầu cảng", title: "Trung tâm khai thác", poly: SITE.ttkt,
    caption: "Nơi điều hành khai thác cầu bến: bố trí tàu cập cầu, điều xe và thiết bị bốc xếp." },
  { id: "khanh-hung", group: "kho-bai", kicker: "Khu kho bãi", title: "Bãi dăm gỗ Khánh Hưng", poly: SITE.khYard,
    caption: "Bãi dăm gỗ Khánh Hưng phía đông đường ra cầu cảng: hai đống dăm lớn, băng tải rải dăm lên đỉnh đống." },
  { id: "thanh-sang", group: "kho-bai", kicker: "Khu kho bãi", title: "Bãi đá Thanh Sang", poly: SITE.thanhSang,
    caption: "Các bãi đá của Thanh Sang dọc mép biển, giữa bãi dăm Khánh Hưng và bờ kè." },
  { id: "ben-3", group: "cau-cang", kicker: "Khu cầu cảng", title: "Bến 3 vạn", rect: [WW[0][0], WH[0][0], WW[2][1] - 40, WW[0][1] + 25],
    caption: "Bến 3 vạn ở phía tây cầu tàu, cho tàu trọng tải khoảng 3 vạn tấn. Chiều dài bến và độ sâu trước bến sẽ cập nhật theo số liệu của cảng." },
  { id: "ben-5", group: "cau-cang", kicker: "Khu cầu cảng", title: "Bến 5 vạn", rect: [WH[0][0], WH[1][0] + 10, WH[2][1] - 45, WH[0][1] + 30],
    caption: "Bến 5 vạn ở phía đông cầu tàu, cho tàu trọng tải khoảng 5 vạn tấn, tàu có thể cập cả hai mạn cầu." },
  { id: "duong-cang", group: "kho-bai", kicker: "Trong cảng", title: "Đường ra cầu cảng", line: SITE.portRoad, w: 16,
    caption: "Đường chính trong cảng, dài khoảng 900 m từ cổng ra tới cầu tàu Bến 3 vạn và Bến 5 vạn." },
  { id: "kiem-ngu", kicker: "Đường nhánh", title: "Đường vào Kiểm Ngư IV", line: SITE.kiemNgu, w: 10, caption: "" },
  { id: "kiem-ngu-iv", kicker: "Kiểm Ngư", title: "Chi cục Kiểm ngư Vùng IV", poly: PL([[1252, 725], [1545, 725], [1545, 982], [1252, 982]]), caption: "" },
  { id: "icd", kicker: "Ngoài cảng", title: "Công ty Cổ phần ICD Cam Ranh", poly: SITE.icd, caption: "" }
];
const ROAD_ZONE = { id: "ngoai", kicker: "Cam Ranh", title: "Phường Cam Linh", caption: "" };
const PLAN_FACTS = [["Tổng diện tích quy hoạch", "67,09 ha (gồm mặt đất và mặt nước)"], ["Đang sử dụng", "25,23 ha, đã cấp giấy CNQSDĐ"],
  ["Lô số 01", "11.470,8 m²"], ["Lô số 02", "8.255,5 m²"], ["Lô số 03", "93.600 m²"], ["Lô số 04", "90.000 m²"], ["Lô số 05", "49.037,7 m²"]];
const at3 = (p, y) => [p[0], y, p[1]];
// (v99) ledat: mọi nhãn địa điểm neo đúng tâm công trình (tâm khối nhà đo từ mô hình), cao hơn mái ~5 m
const INFO = [
  { at: [-2, 13.3, 0], title: "Cổng kiểm soát", kicker: "An ninh",
    text: "Cổng cảng nằm ngay trên đường Nguyễn Trọng Kỷ. Bảo vệ kiểm tra giấy tờ người và phương tiện ra vào; xe hàng qua trạm cân trước khi vào kho bãi.",
    facts: [["Chức năng", "Kiểm soát ra vào"], ["Giờ hoạt động", null], ["Số làn xe", "2 (theo mô hình)"]] },
  { at: [-219, 21, 229], title: "Văn phòng Cảng Cam Ranh", kicker: "Khu văn phòng làm việc",
    text: "Nằm trên trục đường chính Nguyễn Trọng Kỷ, cách cổng cảng khoảng 300 m. Khu văn phòng có hàng rào bao quanh, chỉ ra vào qua cổng có bảo vệ. Đối tác đến làm việc được đón tại sảnh tầng 1.",
    facts: [["Bộ phận", null], ["Số tầng", "4 (theo mô hình)"], ["Liên hệ", null]] },
  { at: [-94.6, 19.7, -56.1], title: "KHO K3, K4", kicker: "Khu kho bãi",
    text: "Hai dãy nhà kho mái che ngay phía tây đường ra cầu cảng, sát cổng cảng.",
    facts: [["Loại hàng", null], ["Diện tích", null], ["Sức chứa", null]] },
  { at: [-93.5, 15.5, -166.6], title: "KHO K5, K6", kicker: "Khu nhà kho", text: "Tổng kho xi măng The Vissai, nhà phân phối Gia Hưng Ninh Bình, ngay sau nhà điều hành Trạm cân 1. Xi măng bao và xi măng rời nhập, xuất qua cảng." },
  { at: [-112, 6, -252], title: "Kho bãi K7", kicker: "Khu kho bãi", text: "Bãi hàng ngoài trời bên cạnh kho K5, K6, nơi đỗ xe đầu kéo và rơ moóc chờ nhận hàng.", facts: [["Loại hàng", null], ["Diện tích", null]] },   // (v156, ledat)
  { at: [(tc3Line()[0][0] + tc3Line()[1][0]) / 2, 7.5, (tc3Line()[0][1] + tc3Line()[1][1]) / 2], title: "Trạm cân 3", kicker: "Khu kho bãi", text: "Trạm cân 3 bên phía Trung tâm khai thác, đối diện Bãi dăm gỗ Khánh Hưng: xe chở đá vào cảng qua cân này trước khi xuống cầu cảng.", facts: [] },
  { at: [-192, 5, -932], title: "Bãi cấu kiện bê tông", kicker: "Bến 3 vạn", text: "Khối Tetrapod bê tông do xe đầu kéo sàn thấp DACINCO chở vào, tập kết ở đầu Bến 3 vạn chờ xuống sà lan." },
  { at: [-16.4, 8.6, -213], title: "Trạm cân", kicker: "Khu nhà kho", text: "Cân xe hàng trước khi vào kho bãi hoặc xuống tàu.", facts: [["Tải trọng cân", null]] },
  { at: [11.8, 10.5, -100], title: "Trạm Rửa xe tự động", kicker: "Trong cảng", text: "Trạm rửa xe tự động trên làn ra cổng: xe hàng rời bãi được rửa sạch bánh và gầm trước khi ra đường, tránh mang bùn đất ra Nguyễn Trọng Kỷ.", facts: [] },
  { at: [-218, 21, -366], title: "Công ty Chế biến Dăm gỗ Đại Thắng", kicker: "Khu kho bãi", text: "Bãi dăm của Công ty Chế biến Dăm gỗ Đại Thắng, vào bằng đường đối diện đường vào Kiểm Ngư IV. Dăm từ xưởng băm được băng tải đổ lên bãi, xe thùng cao nâng ben đổ dăm ở mép bãi.", facts: [["Diện tích", null], ["Sức chứa", null]] },
  { at: [-612, 22, -357], title: "Gas Phoenix (Việt Nam) - CN Cam Ranh", kicker: "Phía Tây Nam", text: "Kho khí hóa lỏng Gas Phoenix chi nhánh Cam Ranh ở cuối đường nhánh: cụm bồn chứa trong tường bao, nhà chứa bình, cầu dẫn có đường ống ra bến xuất hàng.", facts: [] },
  { at: [-768, 20, -305], title: "Nhà máy nhựa đường Cam Ranh", kicker: "Phía Tây Nam", text: "Nhà máy nhựa đường ở mũi đất phía tây, cạnh kho Gas Phoenix.", facts: [] },
  { at: [-80, 12, -350], title: "Kho bãi Dacinco", kicker: "Khu kho bãi", text: "Bãi chứa hàng hóa, thiết bị và container phía tây đường ra cầu cảng, nhà kho dài mái trắng sát mặt đường.", facts: [["Diện tích", null], ["Loại hàng", null]] },
  { at: [-210.1, 14, -548.9], title: "Bãi đá Hóa An", kicker: "Khu kho bãi", text: "Bãi tập kết đá sát mép nước.", facts: [["Diện tích", null]] },
  { at: [119, 23, -634], title: "Bãi dăm gỗ Khánh Hưng", kicker: "Khu kho bãi", text: "Bãi dăm gỗ Khánh Hưng phía đông đường ra cầu cảng: đống dăm lớn được băng tải rải từ bờ tây lên đỉnh, đống thứ hai sát bờ kè phía đông, nhà kho mái xanh ở góc đông bắc.", facts: [["Diện tích", null], ["Loại hàng", "Dăm gỗ"]] },
  { at: [160, 12, -716], title: "Bãi đá Thanh Sang", kicker: "Khu kho bãi", text: "Các bãi đá của Thanh Sang nằm dọc mép biển, phía nam bãi dăm Khánh Hưng, nhìn ra vịnh.", facts: [["Loại hàng", "Đá"]] },
  { at: [-90.8, 17, -711.4], title: "Trung tâm khai thác", kicker: "Khu cầu cảng", text: "Điều hành khai thác cầu bến ở đầu đường dẫn ra cầu tàu.", facts: [["Liên hệ", null]] },
  { at: [464.5, 20.5, -432], title: "Chi cục Kiểm ngư Vùng IV", kicker: "Kiểm Ngư", text: "Khu Chi cục Kiểm ngư Vùng IV cuối đường nhánh: cổng chính, nhà làm việc, sân bóng, quảng trường chào cờ và cầu tàu nơi neo đậu các tàu kiểm ngư.", facts: [] },
  { at: [-41.5, 16.5, -724], title: "Băng tải đá Huỳnh Nghiêm", kicker: "Khu cầu cảng", text: "Đầu nạp đá của hệ thống băng tải đá Huỳnh Nghiêm: xe ben đổ đá vào tháp phễu, băng tải có mái che chạy dọc cầu dẫn ra rót đá xuống tàu.", facts: [] },
  { at: [-92, 12.2, -737.3], title: "Đồn Biên phòng", kicker: "Khu cầu cảng", text: "Đồn Biên phòng cửa khẩu cảng, cạnh Trung tâm khai thác, làm thủ tục biên phòng cho tàu ra vào cảng.", facts: [] },
  { at: [78, 11, -514], title: "Công ty CP Tiếp Vận Khánh Hưng", kicker: "Khu kho bãi", text: "Văn phòng và cổng Công ty Cổ phần Tiếp Vận Khánh Hưng, đơn vị khai thác bãi dăm gỗ Khánh Hưng; đường vô đi qua Trạm sạc Hóa An.", facts: [] },
  { at: [38, 8, -517.8], title: "Trạm sạc Hóa An", kicker: "Khu kho bãi", text: "Trạm sạc xe đầu kéo điện ở đầu đường vô bãi dăm Khánh Hưng: mái che 2 vòm cong, 2 trụ sạc DC trên đảo bê tông, xe đầu kéo điện SANY vào sạc giữa các chuyến.", facts: [] },
  { at: [-62, 8, -896.5], title: "Chòi Taluy", kicker: "Khu cầu cảng", text: "Chòi kiểm đếm hàng (tally) trên cầu tàu, cạnh trụ đèn cao áp có camera giám sát.", facts: [] },
  { at: [-138.8, 9.5, 185.2], title: "Showroom Dầu nhớt", kicker: "Đường Nguyễn Trọng Kỷ", text: "Showroom dầu nhớt AP Saigon Petro, nhà phân phối Cảng Cam Ranh.", facts: [] },
  { at: [-165.3, 20.4, 297.3], title: "Hải quan cửa khẩu Cảng Cam Ranh", kicker: "Đường Nguyễn Trọng Kỷ", text: "Chi cục Hải quan cửa khẩu Cảng Cam Ranh (Chi cục Hải quan khu vực XIII), đối diện Văn phòng Cảng.", facts: [["Địa chỉ", "32 Nguyễn Trọng Kỷ"]] },
  { at: [-116.7, 11.8, 133.7], title: "Xưởng cơ khí CMS", kicker: "Đường Nguyễn Trọng Kỷ", text: "Xưởng cơ khí của Công ty CP DVHH Cảng Cam Ranh: gia công, chế tạo cơ khí, sửa chữa xe cơ giới, động cơ tàu, ép thủy lực.", facts: [["Địa chỉ", "29 Nguyễn Trọng Kỷ"]] },
  { at: [-43.8, 11.5, 65.6], title: "Quán cơm Ba Lành", kicker: "Đường Nguyễn Trọng Kỷ", text: "Cơm phần, cơm dĩa, phở, bánh mì bò kho, bánh mì heo quay, gần cổng cảng.", facts: [] },
  { at: [-68.7, 12.2, 151.1], title: "Kho K2", kicker: "Đường Nguyễn Trọng Kỷ", text: "Kho K2 Cảng Cam Ranh, Văn phòng điều hành Logistics Chi nhánh Cảng Cam Ranh – Công ty TNHH Đá Hóa An 1.", facts: [["Địa chỉ", "18 Nguyễn Trọng Kỷ"]] },
  { at: [-307.2, 15.5, 336.2], title: "Công ty TNHH Thực phẩm Mãi Tín", kicker: "Đường Nguyễn Trọng Kỷ", text: "Văn phòng và xưởng sản xuất thực phẩm đông lạnh của Evertrust Foods Co.,Ltd (ETF).", facts: [["Địa chỉ", "17 Nguyễn Trọng Kỷ"]] },
  { at: [-124.5, 15.3, 234.3], title: "Cảng vụ Hàng hải Nha Trang", kicker: "Đường Nguyễn Trọng Kỷ", text: "Đại diện Cảng vụ Hàng hải Nha Trang tại Cam Ranh và Trường Sa, đối diện Văn phòng Công ty Dacinco.", facts: [["Địa chỉ", "28 Nguyễn Trọng Kỷ"]] },
  { at: [-167.6, 12.5, 211.1], title: "Văn phòng Công ty Dacinco", kicker: "Đường Nguyễn Trọng Kỷ", text: "Sát hàng rào Văn phòng Cảng Cam Ranh.", facts: [] },
  { at: [-155.4, 8.7, 194.3], title: "Văn phòng Công ty CMS", kicker: "Đường Nguyễn Trọng Kỷ", text: "Giữa Văn phòng Dacinco và Showroom dầu nhớt.", facts: [] },
  { at: [-135.8, 10.7, 161.2], title: "Trạm xăng dầu Cảng Cam Ranh", kicker: "Đường Nguyễn Trọng Kỷ", text: "Trạm cung ứng xăng dầu Cảng Cam Ranh, 29 Nguyễn Trọng Kỷ.", facts: [] },
  { at: [157, 16, 3.8], title: "Văn phòng Công ty CP ICD Cam Ranh", kicker: "Ngoài cảng", text: "Tòa nhà văn phòng màu kem viền xanh, 3 tầng có chòi mái ngói trên sân thượng, nhìn ra sân bãi bê tông rộng và cổng trên đường dọc hàng rào phía bắc.", facts: [] },
  { at: [229, 14, -135], title: "Công ty Cổ phần ICD Cam Ranh", kicker: "Ngoài cảng", text: "Cảng cạn (ICD) cạnh đường ra cầu cảng: bãi đúc và tập kết cấu kiện bê tông, dầm, khối bê tông, tetrapod, bãi container, nhà xưởng và bãi đậu xe đầu kéo rơ-moóc lạnh.", facts: [] },
  { at: [-166.1, 12, -930.6], title: "Bến 3 vạn", kicker: "Cầu tàu", text: "Bến phía tây cầu tàu, cho tàu khoảng 3 vạn tấn.", facts: [["Chiều dài bến", null], ["Độ sâu trước bến", null]] },
  { at: [53.9, 12, -919.6], title: "Bến 5 vạn", kicker: "Cầu tàu", text: "Bến phía đông cầu tàu, cho tàu khoảng 5 vạn tấn, cập được hai mạn.", facts: [["Chiều dài bến", null], ["Độ sâu trước bến", null]] }
];
const CHARACTERS = [
  { id: "khach", label: "Khách nam", sub: "Vest, sơ mi · mũ trắng", staff: false, def: "Khách", greet: n => `Chào ${n}! Chào mừng quý khách đến với Cảng Cam Ranh.` },
  { id: "khach-nu-vest", label: "Khách nữ", sub: "Vest, sơ mi · mũ trắng", staff: false, def: "Khách", greet: n => `Chào ${n}! Chào mừng quý khách đến với Cảng Cam Ranh.` },
  { id: "can-bo", label: "CBNV nam", sub: "Đồng phục Cảng · mũ vàng", staff: true, def: "Cán bộ", greet: n => `Chào ${n}! Chào mừng cán bộ công nhân viên đến với tour 3D Cảng Cam Ranh.` },
  { id: "can-bo-nu", label: "CBNV nữ", sub: "Đồng phục Cảng · mũ vàng", staff: true, def: "Cán bộ", greet: n => `Chào ${n}! Chào mừng cán bộ công nhân viên đến với tour 3D Cảng Cam Ranh.` }
];
const isStaff = () => !!(CHARACTERS.find(c => c.id === chosen) || {}).staff;

/* ---------------- setup ---------------- */
const $ = id => document.getElementById(id);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = matchMedia("(hover: none), (pointer: coarse)").matches;
if (isTouch) document.body.classList.add("touch");
document.body.classList.add("intro");
const V3 = (x, y, z) => new THREE.Vector3(x, y, -z);   // site coords -> three.js
let renderer, scene, camera, sun, clock;
const anim = [];   // per-frame updaters

function fail(msg) { $("loadMsg").innerHTML = `<div class="err">${msg}</div>`; }

/* (v206) soft white sprite textures (clouds, smoke) computed in JS, not drawn on a canvas: some phone browsers add random colour
   noise to canvas pixels for anti-fingerprinting, which showed up as coloured dots in the semi-transparent clouds. */
function alphaTex(w, h, alphaAt) {
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.max(0, Math.min(255, Math.round(alphaAt(x + .5, y + .5) * 255))); }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
function canvasTex(w, h, draw, repeat) {
  let c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  if (isTouch && w * h > 300000) { const d = document.createElement("canvas"); d.width = w >> 1; d.height = h >> 1; d.getContext("2d").drawImage(c, 0, 0, d.width, d.height); c = d; }   // (v224) phones: big painted textures at half size (1/4 memory)
  const t = new THREE.CanvasTexture(c);
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 4; return t;
}

function buildScene() {
  const HAZE_C = new THREE.Color("#cbd9df");
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(HAZE_C, 260, 4200);
  scene.background = HAZE_C;

  // sky dome
  const skyTex = canvasTex(4, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#2f6db3"); gr.addColorStop(.35, "#5f9ad0"); gr.addColorStop(.47, "#b9d3e2"); gr.addColorStop(.5, "#d8e5e9"); gr.addColorStop(1, "#d8e5e9");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4800, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -1; scene.add(sky); anim.push(() => sky.position.copy(camera.position));
  // clouds
  const cloudTex = (() => { const B = []; for (let i = 0; i < 9; i++) B.push([20 + Math.random() * 88, 26 + Math.random() * 14, 14 + Math.random() * 16]);
    return alphaTex(128, 64, (x, y) => { let k = 1; for (const [bx, by, r] of B) { const d = Math.hypot(x - bx, y - by); if (d < r) k *= 1 - .9 * (1 - d / r); } return 1 - k; }); })();   // (v206) no canvas (phone colour noise)
  const CR = rng(5), clouds = [];
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, transparent: true, opacity: .85, depthWrite: false }));
    const a = CR() * Math.PI * 2, d = 900 + CR() * 2600;
    s.position.set(Math.cos(a) * d, 260 + CR() * 520, Math.sin(a) * d); s.scale.set(700 + CR() * 600, 230 + CR() * 120, 1);
    scene.add(s); clouds.push({ s, sp: 3 + CR() * 4 });
  }
  // a few lower, thinner clouds that pass overhead
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, transparent: true, opacity: .55, depthWrite: false }));
    s.position.set((CR() - .5) * 4000, 170 + CR() * 120, (CR() - .5) * 4000 + 380); s.scale.set(260 + CR() * 260, 80 + CR() * 50, 1);
    scene.add(s); clouds.push({ s, sp: 5 + CR() * 4 });
  }
  anim.push((t, dt) => { for (const c of clouds) { c.s.position.x += c.sp * dt; c.s.position.z += c.sp * .35 * dt; if (c.s.position.x > 3600) c.s.position.x -= 7200; if (c.s.position.z > 3600) c.s.position.z -= 7200; } });

  // light
  scene.add(new THREE.HemisphereLight(0xe4f1ff, 0x8d8676, 0.72));
  sun = new THREE.DirectionalLight(0xfff1dc, 0.92);
  sun.castShadow = true;
  const sm = isTouch ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 500 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);

  // ground: land (extruded so the shore has a face), lots, ponds, roads; sea all round
  const conc = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#a9a69d"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.06)"; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); }
    g.strokeStyle = "rgba(0,0,0,.09)"; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  }, [1 / 8, 1 / 8]);
  const shapeOf = poly => new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, z)));
  const flat = (poly, y, mat, order) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(poly)), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
    if (order !== undefined) m.renderOrder = order; scene.add(m); return m;
  };
  const land = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(SITE.land), { depth: 2.2, bevelEnabled: false }), [new THREE.MeshLambertMaterial({ map: conc, color: 0xe6dfcf }), new THREE.MeshLambertMaterial({ color: 0x8a877e })]);
  land.rotation.x = -Math.PI / 2; land.position.y = -2.2; land.receiveShadow = true; land.renderOrder = -20; scene.add(land);
  const lotMat = c => new THREE.MeshLambertMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -1, depthWrite: false });
  for (const a of WORLD.areas) flat(a.poly, .01 * a.layer, lotMat(a.color), -12 + a.layer);
  const pondMat = new THREE.MeshPhongMaterial({ color: 0x3f6866, shininess: 60, specular: 0x334444, polygonOffset: true, polygonOffsetFactor: -1, depthWrite: false });
  const pondMats = [0x46663a, 0x3a5a3c, 0x2a463c, 0x586e3a, 0x2f5048].map(c => new THREE.MeshPhongMaterial({ color: c, shininess: 70, specular: 0x334444, polygonOffset: true, polygonOffsetFactor: -1, depthWrite: false }));
  WORLD.ponds.forEach((p, i) => flat(p, .03, pondMats[(i * 7 + 3) % pondMats.length], -8));
  const roadGeo = {};
  for (const rd of WORLD.roads) {
    const arr = roadGeo[rd.color] || (roadGeo[rd.color] = []), hw = rd.w / 2;
    for (let i = 0; i < rd.pts.length - 1; i++) {
      const [ax0, az0] = rd.pts[i], [bx0, bz0] = rd.pts[i + 1], L = Math.hypot(bx0 - ax0, bz0 - az0) || 1, ux = (bx0 - ax0) / L, uz = (bz0 - az0) / L;
      const ax = ax0 - ux * hw * .9, az = az0 - uz * hw * .9, bx = bx0 + ux * hw * .9, bz = bz0 + uz * hw * .9, nx = -uz * hw, nz = ux * hw, y = .04;
      arr.push(ax + nx, y, -(az + nz), bx - nx, y, -(bz - nz), bx + nx, y, -(bz + nz), ax + nx, y, -(az + nz), ax - nx, y, -(az - nz), bx - nx, y, -(bz - nz));
    }
  }
  for (const [c, arr] of Object.entries(roadGeo)) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
    { const uv = []; for (let k = 0; k < arr.length; k += 3) uv.push(arr[k] / 7, -arr[k + 2] / 7); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); }   // (v121) asphalt grain
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c, map: NATURE.asphalt(), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, depthWrite: false }));
    m.receiveShadow = true; m.renderOrder = -6; scene.add(m);
  }
  const water = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#2c6c80"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(210,240,248,${.08 + Math.random() * .14})`; g.lineWidth = 1 + Math.random(); const x = Math.random() * w, y = Math.random() * h, l = 6 + Math.random() * 18; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 2, x + l, y); g.stroke(); }
  }, [260, 260]);
  const plane = (x0, x1, z0, z1, y, mat, recv = true) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat);
    m.rotation.x = -Math.PI / 2; m.position.copy(V3((x0 + x1) / 2, y, (z0 + z1) / 2)); m.receiveShadow = recv; scene.add(m); return m;
  };
  plane(-4000, 4000, -4000, 4000, -1.3, new THREE.MeshPhongMaterial({ map: water, color: 0xffffff, shininess: 30, specular: 0x24343c }), true);
  anim.push((t) => { water.offset.set(t * .004, t * .0025); });
  // stockpiles (sand, stone)
  WORLD.piles.forEach((p, i) => scene.add(STONE.pile(p.x, p.z, p.r, p.h, p.sx || 1, p.color, p.kind, i + 3)));   // (v130) realistic crushed-stone / sand heaps (stone.js)
  WORLD.ships.forEach(buildShip);
  // mountains across the bay
  const ridge = (yaw) => { const a = yaw; const t = Math.sin((a + 125) / 265 * Math.PI); return .25 + t * (2.3 + 1.1 * Math.sin(a * .11) + .6 * Math.sin(a * .37 + 1) + .25 * Math.sin(a * 1.3)); };
  for (const [dist, col, sc] of []) {   // replaced by buildBay() island ranges
    const pos = [], idx = []; let k = 0;
    for (let a = -125; a <= 140; a += 1.5) {
      const r = a * D2R, h = Math.tan(ridge(a) * sc * D2R) * dist * 1.25;
      const x = Math.sin(r) * dist, z = Math.cos(r) * dist;
      pos.push(x, -2, -z, x, h, -z);
      if (k) idx.push(2 * k - 2, 2 * k - 1, 2 * k, 2 * k - 1, 2 * k + 1, 2 * k);
      k++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })));
  }

  // road paint (decals) merged per colour
  const decal = {};
  for (const d of WORLD.decals) {
    const L = Math.hypot(d.bx - d.ax, d.bz - d.az), ux = (d.bx - d.ax) / L, uz = (d.bz - d.az) / L, nx = -uz * d.w / 2, nz = ux * d.w / 2;
    const segs = d.dash ? [] : [[0, L]];
    if (d.dash) { const per = d.dash[0] + d.dash[1]; for (let s = -((d.ph || 0) % per); s < L; s += per) if (s + d.dash[0] > 0) segs.push([Math.max(0, s), Math.min(L, s + d.dash[0])]); }
    const arr = decal[d.color] || (decal[d.color] = []);
    for (const [s0, s1] of segs) {
      const ax = d.ax + ux * s0, az = d.az + uz * s0, bx = d.ax + ux * s1, bz = d.az + uz * s1, y = .03;
      arr.push(ax + nx, y, -(az + nz), bx + nx, y, -(bz + nz), bx - nx, y, -(bz - nz), ax + nx, y, -(az + nz), bx - nx, y, -(bz - nz), ax - nx, y, -(az - nz));
    }
  }
  for (const [c, arr] of Object.entries(decal)) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.receiveShadow = true; scene.add(m);
  }

  // boxes: containers (corrugated) and everything else, as two instanced meshes
  const corr = canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) { g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(x, 0, 2, h); }
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
  });
  const solids = WORLD.boxes.filter(b => !b.roof && !b.hide);
  const yAxis = new THREE.Vector3(0, 1, 0);
  const isCont = b => Math.abs((b.y1 - b.y0) - 2.59) < .02;
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  for (const [list, mat] of [[solids.filter(isCont), new THREE.MeshLambertMaterial({ map: corr })], [solids.filter(b => !isCont(b)), new THREE.MeshLambertMaterial()]]) {
    const im = new THREE.InstancedMesh(unit, mat, list.length);
    list.forEach((b, i) => {
      if (b.rot !== undefined) { q.setFromAxisAngle(yAxis, b.rot); m4.compose(V3(b.cx, (b.y0 + b.y1) / 2, b.cz), q, new THREE.Vector3(b.w, b.y1 - b.y0, b.d)); }
      else { q.set(0, 0, 0, 1); m4.compose(V3((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2), q, new THREE.Vector3(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0)); }
      im.setMatrixAt(i, m4);
      col.set(b.color); if (b.jitter) col.multiplyScalar(1 - b.jitter * .12);
      im.setColorAt(i, col);
    });
    im.castShadow = true; im.receiveShadow = true; scene.add(im);
  }
  // warehouse roof
  for (const b of WORLD.boxes.filter(b => b.roof)) {
    const w = b.wh, zm = (w.z0 + w.z1) / 2, P = (x, y, z) => [x, y, -z];
    const v = [].concat(
      P(w.x0, w.h, w.z0), P(w.x1, w.h, w.z0), P(w.x1, w.ridge, zm), P(w.x0, w.h, w.z0), P(w.x1, w.ridge, zm), P(w.x0, w.ridge, zm),
      P(w.x0, w.ridge, zm), P(w.x1, w.ridge, zm), P(w.x1, w.h, w.z1), P(w.x0, w.ridge, zm), P(w.x1, w.h, w.z1), P(w.x0, w.h, w.z1),
      P(w.x0, w.h, w.z0), P(w.x0, w.ridge, zm), P(w.x0, w.h, w.z1), P(w.x1, w.h, w.z0), P(w.x1, w.h, w.z1), P(w.x1, w.ridge, zm));
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: b.color, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; scene.add(m);
  }
  // trees (v121: realistic leaf-card trees, whitewashed trunks, see nature.js)
  NATURE.forest(WORLD.trees.filter(([x, z]) => Math.hypot(x + 23.7, z - 39.05) > 2), (x, z, h) => .74 + h * .3);   // (v177, ledat) no tree in front of Quán Su Bắp
  buildStreetscape(); buildOfficeGreens();
  // static cables (crane stays)
  for (const l of WORLD.lines.filter(l => l.color !== "#2c3740")) {
    const g = new THREE.BufferGeometry().setFromPoints([V3(...l.a), V3(...l.b)]);
    scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: l.color })));
  }
  buildTrucks();
  buildBirds(); buildFlocks(); buildPlane();
  buildSigns();
  buildCar();
}

/* ---------- name boards: port gate, office facade, street sign ---------- */
function signTex(lines, w, h, bg, fg) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach(([t, size, weight, y]) => { g.font = `${weight} ${size}px "Be Vietnam Pro", "Segoe UI", sans-serif`; g.fillText(t, w / 2, y * h); });
  });
}
function board(tex, wM, hM, x, y, z, faceHeading) { // faceHeading: site direction the sign faces (0 = north)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wM, hM), new THREE.MeshLambertMaterial({ map: tex }));
  m.position.copy(V3(x, y, z)); m.rotation.y = Math.PI - faceHeading; scene.add(m); return m;
}
function postSign(text, x, z, faceHeading, bg = "#1f4f7a") { // two-sided sign on a post
  const lines = Array.isArray(text) ? text : [[text, 56, 700, .55]];
  const tex = signTex(lines, 512, 150, bg, "#ffffff");
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3.6, 8), new THREE.MeshLambertMaterial({ color: 0x9aa5ad })); pole.position.copy(V3(x, 1.8, z)); pole.castShadow = true; scene.add(pole);
  const fx = Math.sin(faceHeading) * .04, fz = Math.cos(faceHeading) * .04;
  board(tex, 3, .88, x + fx, 3.3, z + fz, faceHeading); board(tex, 3, .88, x - fx, 3.3, z - fz, faceHeading + Math.PI);
}
function buildSigns() {
  const gate = signTex([["CẢNG CAM RANH", 92, 700, .58]], 1024, 160, "#1f4f7a", "#ffffff");
  const st = [["ĐƯỜNG", 34, 600, .3], ["NGUYỄN TRỌNG KỶ", 50, 700, .68]];
  for (const s of [110, 352]) { const p = pointAt(SITE.ntk, s); postSign(st, p.x - p.dz * (9 + ACROSS_SHIFT), p.z + p.dx * (9 + ACROSS_SHIFT), Math.atan2(p.dz, -p.dx), "#1b6a3c"); }
  const sideSign = (text, x, z, h) => postSign(text, x, z, h);
  // (v121) ledat: bỏ hết các biển tên khu màu xanh trên cột (Nhà kho, Đường ra cầu cảng, Dacinco, Hóa An, Khánh Hưng, Bến 3 vạn, Bến 5 vạn)
  
  buildGateBarriers();
}
/* ---------- port gate barriers: lift when the company car comes through ---------- */
const BARRIERS = [];
function buildGateBarriers() { // one barrier per lane at each checkpoint; it lifts when a vehicle comes up to it
  for (const c of CHECKPOINTS) {
    const u = c.u, r = [u[1], -u[0]];   // r = right of the way into the port
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0x6b5a2a })); beacon.position.copy(V3(c.x, 3.25, c.z)); scene.add(beacon);
    for (const sd of [1, -1]) {   // sd 1: inbound lane (right of u), barrier before the booth; sd -1: outbound lane
      const lane = [r[0] * sd, r[1] * sd], px = c.x + lane[0] * 1.5 - u[0] * 3 * sd, pz = c.z + lane[1] * 1.5 - u[1] * 3 * sd;
      const holder = new THREE.Group(); holder.position.copy(V3(px, 1.05, pz)); holder.rotation.y = Math.atan2(lane[1], lane[0]); scene.add(holder);
      const pivot = new THREE.Group(); pivot.userData.dyn = true; holder.add(pivot);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(5.6, .16, .16), new THREE.MeshLambertMaterial({ color: 0xd8322b })); arm.position.x = 2.9; arm.castShadow = true; pivot.add(arm);
      for (let k = 0; k < 3; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(.9, .17, .17), new THREE.MeshLambertMaterial({ color: 0xffffff })); w.position.x = 1.1 + k * 1.8; pivot.add(w); }
      const post = new THREE.Mesh(new THREE.BoxGeometry(.45, 1.2, .45), new THREE.MeshLambertMaterial({ color: 0xe9e6dc })); post.position.copy(V3(px, .6, pz)); scene.add(post);
      const b = { x: px + lane[0] * 3.9, z: pz + lane[1] * 3.9, a: 0, was: 0 }; BARRIERS.push(b);
      anim.push((t, dt) => {
        let want = 0;
        for (const v of vehicles) { if (v === car && !car.ride) continue; const rx = b.x - v.x, rz = b.z - v.z, d = Math.hypot(rx, rz); if (d < 45 && (v.v || 0) > -1) { const fx = Math.sin(v.heading), fz = Math.cos(v.heading), al = rx * fx + rz * fz, lt = Math.abs(rx * fz - rz * fx), front = al - v.hl;
          // the arm only lifts once the vehicle has come to a stop in front of it, and stays up until it has rolled through
          if (v.truck ? v.bar === b && (v.barS - v.d - v.hl < 3 && v.v < .4 || b.a > .25) : lt < 4.5 && al > -v.hl - 1 && ((front < 3 && Math.abs(v.v || 0) < .4) || (b.a > .25 && front < 8))) want = 1.35; } }
        if (want && !b.was && Math.hypot(player.x - b.x, player.z - b.z) < 60) sfx.beep(); b.was = want;
        b.a += clamp(want - b.a, -dt * .9, dt * .9); pivot.rotation.z = b.a;
        if (sd === 1) beacon.material.color.setHex(BARRIERS.some(q => q.was && Math.hypot(q.x - c.x, q.z - c.z) < 12) && Math.sin(t * 9) > 0 ? 0xffb020 : 0x6b5a2a);
      });
    }
  }
}
/* speed limit for a vehicle coming up to a barrier: slow down, wait until the arm is up, roll through */
function barrierLimit(v, fx, fz) {
  let lim = 99;
  for (const b of BARRIERS) {
    const rx = b.x - v.x, rz = b.z - v.z, al = rx * fx + rz * fz, lt = Math.abs(rx * fz - rz * fx);
    if (lt > 4.5 || al < -v.hl - 1 || al > 40) continue;
    const front = al - v.hl;   // distance from the vehicle's nose to the arm
    if (b.a < 1.1 && front > -.5) lim = Math.min(lim, clamp((front - 1.2) * .8, 0, 99));
    lim = Math.min(lim, 3.2 + Math.max(0, front) * .3);
  }
  return lim;
}
/* ---------- ships alongside the wharf ---------- */
function buildShip(s) {
  const m = c => new THREE.MeshLambertMaterial({ color: c }), add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.copy(V3(x, y, z)); o.castShadow = true; o.receiveShadow = true; scene.add(o); return o; };
  const L = s.x1 - s.x0, B = s.z1 - s.z0, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
  add(new THREE.BoxGeometry(L - 8, 3.4, B), m(s.hull), cx + 2, -1.6, cz);
  add(new THREE.BoxGeometry(L - 8, 5.2, B), m(0x26323d), cx + 2, 2.7, cz);
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(B / 2, B / 2, 8.6, 3, 1), m(0x26323d)); bow.rotation.y = 0; bow.scale.set(.9, 1, 1); bow.position.copy(V3(s.x0 + 4, 1.0, cz)); bow.rotation.set(0, Math.PI / 2, 0); scene.add(bow);
  add(new THREE.BoxGeometry(L - 8.2, .3, B - .4), m(0x8f2f2a), cx + 2, 5.45, cz);
  const sx = s.x1 - 18; add(new THREE.BoxGeometry(14, 12, B - 4), m(0xeceae4), sx, 11.3, cz); add(new THREE.BoxGeometry(10, 2, B + 1), m(0xd9dde0), sx, 18.3, cz);
  add(new THREE.BoxGeometry(3, 6, 3), m(0xc44b36), sx + 3, 20, cz);
  if (s.name) anim.push((t, dt) => { if (Math.random() < dt * 2.5) puff(sx + 3, 23.5, cz, 0x6d6f72, 2.6, 7, 1.4, 1.6, .6, .35); });
  const holds = Math.max(3, Math.floor((L - 40) / 24));
  for (let i = 0; i < holds; i++) {
    const hx = s.x0 + 14 + i * ((L - 40) / holds) + 8;
    add(new THREE.BoxGeometry(14, 1.2, B - 7), m(0x5a6b4c), hx, 6.2, cz);
    if (i < holds - 1) { add(new THREE.BoxGeometry(1.2, 16, 1.2), m(0xe8d27a), hx + 10, 13.5, cz); const boom = add(new THREE.BoxGeometry(.7, .7, 20), m(0xe8d27a), hx + 10, 17, cz + (s.z1 > -900 ? -6 : 6)); boom.rotation.x = .5; }
  }
  if (s.name) { const tex = signTex([["CẢNG CAM RANH · " + s.name.toUpperCase(), 44, 700, .55]], 512, 80, "#1f4f7a", "#ffffff"); }
}
/* ---------- moving vehicles share one list so people and vehicles can keep clear of each other ---------- */
const vehicles = [];
/* (v155, ledat) universal no-overlap rule: before moving, every vehicle sweeps its footprint forward by its stopping distance; if that
   swept box would touch another vehicle in front of it, or a person (NPC or the player), it slows to stop short. When two vehicles block
   each other's way (crossing at a junction / turning across a lane) the one registered first keeps going and the other waits. */
const _vIdx = new Map();
function sweepYield(v, want) {
  const _now = performance.now();
  if (v._px !== v.x || v._pz !== v.z) { v._mvT = _now;   // remember movement, and how sharply it is turning (curvature, + = right)
    const ds = v._px === undefined ? 0 : Math.hypot(v.x - v._px, v.z - v._pz);
    if (ds > .05 && ds < 5) { let dh = v.heading - v._ph; dh -= Math.round(dh / (2 * Math.PI)) * 2 * Math.PI; v._k = clamp((v._k || 0) * .6 + dh / ds * .4, -.3, .3); }
    if (ds > .05 || v._px === undefined) { v._px = v.x; v._pz = v.z; v._ph = v.heading; } }
  if (isFinite(v.x)) { if ((v.v || 0) < .2) { if (!v._stl) v._stl = _now; } else v._stl = 0; if ((v.v || 0) < .8) { if (!v._slw) v._slw = _now; } else v._slw = 0; }   // (v199) _slw: crawling clock (a vehicle inching back and forth in a standoff never trips the 0.2 m/s clock)   // (v169) stall clock runs even while the caller already holds it at 0
  if (!(want > 0) || !isFinite(v.x)) { if (!v._aw) v._why = "hold"; v._aw = 0; return want; }
  // held up for more than 4 s (two vehicles nosed into each other's safety margins at a turn): drop the margins and creep on if there is real room
  const stuck = v._stl && _now - v._stl > 4000, pad = .35;
  const f0 = Math.sin(v.heading), f1 = Math.cos(v.heading), hl = v.hl || 3, hw = (v.hw || (v.truck ? 1.3 : 1)) + pad;
  const L = Math.max(2.5, Math.max(0, v.v || 0) * 1.6 + 2.5), HL = hl + L / 2, cx = v.x + f0 * L / 2, cz = v.z + f1 * L / 2;
  const sepAx = (ax0, ax1, dx, dz, ahl, ahw, af0, af1, bhl, bhw, bf0, bf1) => {
    const pa = Math.abs(af0 * ax0 + af1 * ax1) * ahl + Math.abs(af1 * ax0 - af0 * ax1) * ahw, pb = Math.abs(bf0 * ax0 + bf1 * ax1) * bhl + Math.abs(bf1 * ax0 - bf0 * ax1) * bhw;
    return Math.abs(dx * ax0 + dz * ax1) > pa + pb; };
  const boxHit = (ax, az, ahl, ahw, af0, af1, bx, bz, bhl, bhw, bf0, bf1) => { const dx = bx - ax, dz = bz - az;
    return !(sepAx(af0, af1, dx, dz, ahl, ahw, af0, af1, bhl, bhw, bf0, bf1) || sepAx(af1, -af0, dx, dz, ahl, ahw, af0, af1, bhl, bhw, bf0, bf1) ||
             sepAx(bf0, bf1, dx, dz, ahl, ahw, af0, af1, bhl, bhw, bf0, bf1) || sepAx(bf1, -bf0, dx, dz, ahl, ahw, af0, af1, bhl, bhw, bf0, bf1)); };
  const idx = o => { let i = _vIdx.get(o); if (i === undefined) { i = vehicles.indexOf(o); _vIdx.set(o, i); } return i; };
  let lim = want;
  for (const o of vehicles) {
    if (o === v || !isFinite(o.x) || (o.hidden && !(_now - (o._mvT || -1e9) < 1500))) continue;
    if (atBay(v, o)) continue;
    const dx = o.x - v.x, dz = o.z - v.z; if (dx * dx + dz * dz > 1600) continue;
    if (v._slw && _now - v._slw > 7000 && o._slw && _now - o._slw > 7000 && typeof o._why === "string" && o._why.replace(/rx$/, "") === "veh" + idx(v) && idx(v) < idx(o)) continue;   // (v166) both held up by each other for 7 s: the first registered goes, so they never lock forever
    const of0 = Math.sin(o.heading), of1 = Math.cos(o.heading), rx = stuck && of0 * f0 + of1 * f1 < .85;   // crossing or meeting head-on (not one behind the other)   // rx: held up at a crossing -> real sizes only
    const ohl = o.hl || 3, ohw = (o.hw || (o.truck ? 1.3 : 1)) + (rx ? 0 : .1);
    const ext = Math.abs(of0 * f0 + of1 * f1) * ohl + Math.abs(of1 * f0 - of0 * f1) * ohw;
    const ahead = dx * f0 + dz * f1; if (ahead + ext <= hl) continue;   // its body reaches past my front (long truck turning across me) -> it counts
    if (rx ? !boxHit(v.x + f0 * .75, v.z + f1 * .75, hl + .75, hw - .3, f0, f1, o.x, o.z, ohl, ohw, of0, of1) : !boxHit(cx, cz, HL, hw, f0, f1, o.x, o.z, ohl, ohw, of0, of1)) continue;
    // the other one is also driving into me: the first registered goes, the other waits
    const near = boxHit(v.x + f0 * 1.5, v.z + f1 * 1.5, hl + 1.5, hw, f0, f1, o.x, o.z, ohl, ohw, of0, of1);   // about to touch: always stop
    // ... and only while the other can still pull up short of my real path (its body plus its stopping distance stays clear of it)
    const So = Math.pow(o.v || 0, 2) / 6 + .8, oCan = !boxHit(cx, cz, HL, hw - .15, f0, f1, o.x + of0 * So / 2, o.z + of1 * So / 2, ohl + So / 2, ohw - .1, of0, of1);
    if (!near && oCan && (o.v || 0) > .3 && -(dx * of0 + dz * of1) > 0 && idx(v) < idx(o)) { const Lo = Math.max(2.5, o.v * 1.6 + 2.5);
      if (boxHit(o.x + of0 * Lo / 2, o.z + of1 * Lo / 2, ohl + Lo / 2, ohw + .25, of0, of1, v.x, v.z, hl, hw - .35, f0, f1)) continue; }
    { const q = clamp((ahead - hl - ext - (rx ? .4 : 1.2)) * .8, 0, want); if (q < lim) { lim = q; v._why = 'veh' + idx(o) + (rx ? 'rx' : ''); } }
  }
  // (v155) crossing traffic: roll both vehicles forward along their current arcs for 3 s. If they would meet, the one whose nose points
  // into the other's body gives way (slows so it can stop short of the meeting point); a vehicle already in the way keeps going and clears.
  const arc = (o, s) => { const k = o._k || 0, h0 = o.heading; if (Math.abs(k) < 1e-4) return [o.x + Math.sin(h0) * s, o.z + Math.cos(h0) * s, h0];
    const h1 = h0 + k * s; return [o.x + (Math.cos(h0) - Math.cos(h1)) / k, o.z + (Math.sin(h1) - Math.sin(h0)) / k, h1]; };
  const vv = Math.max(0, v.v || 0), rhw = hw - .05;
  for (const o of vehicles) {
    if (o === v || !isFinite(o.x) || (o.hidden && !(_now - (o._mvT || -1e9) < 1500))) continue;
    const ov = Math.max(0, o.v || 0); if (vv < .5 && ov < .5) continue;
    const dx0 = o.x - v.x, dz0 = o.z - v.z; if (dx0 * dx0 + dz0 * dz0 > 3600) continue;
    const ohl = o.hl || 3, ohw = (o.hw || (o.truck ? 1.3 : 1)) + .3;
    for (let tt = .25; tt <= 3; tt += .25) {
      const A = arc(v, Math.max(vv, 2) * tt), Bp = arc(o, ov * tt), a0 = Math.sin(A[2]), a1 = Math.cos(A[2]), b0 = Math.sin(Bp[2]), b1 = Math.cos(Bp[2]);
      if (Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) > hl + ohl + 3) continue;
      if (!boxHit(A[0], A[1], hl, rhw, a0, a1, Bp[0], Bp[1], ohl, ohw, b0, b1)) continue;
      if (Math.abs(a0 * b0 + a1 * b1) > .94 && (o.v || 0) > .5) break;   // same lane / head-on in lane: handled by the sweep above
      const dx = Bp[0] - A[0], dz = Bp[1] - A[1], myNose = dx * a0 + dz * a1 - hl, itsNose = -(dx * b0 + dz * b1) - ohl;
      if (myNose > itsNose || (Math.abs(myNose - itsNose) < .3 && idx(v) > idx(o))) {
        const d = Math.max(0, Math.max(vv, 2) * tt - 2.5); const q = Math.min(want, Math.sqrt(2 * 3.2 * d)); if (q < lim) { lim = q; v._why = 'cross' + idx(o); } }
      break;
    }
  }
  const kk = v._k || 0;
  const person = (px, pz) => { const dx = px - v.x, dz = pz - v.z, a = dx * f0 + dz * f1; if (a <= Math.min(hl * .6, hl - 1) || a > hl + L + .6) return;   // someone standing beside the cab is not in the way
    if (Math.abs(dx * f1 - dz * f0 - kk * a * a / 2) < Math.max(hw + .3, 1.25)) { const q = clamp((a - hl - 1.6) * .8, 0, want); if (q < lim) { lim = q; v._why = 'person'; } } };
  for (const n of npcs) if (n.c && n.c.group && n.c.group.visible && !n.ride) person(n.x, n.z);
  if (player.char && player.char.group && player.char.group.visible) person(player.x, player.z);
  return lim;
}
/* (v199, ledat) VƯỢT PHẢI: a vehicle held up behind a slower or waiting one in its own lane pulls out to the right, passes it and pulls
   back into its lane once it is well clear. It only starts when the whole stretch it needs on the right is clear (no vehicle, no person,
   nothing built) and the road ahead allows it (zoneOk: no barrier, weighbridge / station, junction or sharp bend coming up).
   pathAt(s) -> [x, z, fx, fz]: lane centre s metres ahead of the vehicle's centre (s < 0 behind), unit direction of travel.
   Returns { off, look, yaw }: the sideways offset to drive at now (+ = right), the offset to check the road ahead along, and the
   small steering yaw while it moves across. */
function passRight(v, pathAt, cruise, zoneOk, dt) {
  const P = v._ps || (v._ps = { st: 0, off: 0, tgt: 0, lead: null, slow: 0, t: 0, chk: 0, W: 0 });
  const now = performance.now() / 1000;
  const lane = (o, maxA) => {   // where o sits relative to my lane: along (centre to centre) and sideways (+ = right), or null
    const h = pathAt(0), a0 = (o.x - h[0]) * h[2] + (o.z - h[1]) * h[3]; if (a0 < -30 || a0 > maxA) return null;
    const q = pathAt(a0); return { a: a0, l: (o.x - q[0]) * q[3] - (o.z - q[1]) * q[2], dot: Math.sin(o.heading) * q[2] + Math.cos(o.heading) * q[3] }; };
  // is the strip at offset `off` clear from s0 to s1 (skip = the vehicle being passed when it is far enough to the side)?
  const clear = (off, s0, s1, skip) => {
    for (let s = s0; s <= s1; s += 1.5) {
      const q = pathAt(s), x = q[0] + q[3] * off, z = q[1] - q[2] * off;
      if (typeof free === "function" && (!free(x + q[3] * (v.hw + .4), z - q[2] * (v.hw + .4)) && !free(x + q[3] * (v.hw + 1.2), z - q[2] * (v.hw + 1.2)))) return false;   // fence / building at the outer edge
      for (const o of vehicles) { if (o === v || o === skip || o.hidden || !isFinite(o.x)) continue;
        const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > 400) continue; const sn = Math.sin(o.heading), cs = Math.cos(o.heading);
        if (Math.abs(dx * sn + dz * cs) < (o.hl || 3) + 1.2 && Math.abs(dx * cs - dz * sn) < (o.hw || 1) + v.hw + .35) return false; }
      for (const n of peopleList()) if (Math.hypot(n.x - x, n.z - z) < v.hw + 1.2) return false;
    }
    return true; };
  const rate = .3 + Math.max(0, v.v || 0) * .3;   // sideways speed grows with forward speed (no sliding sideways at a standstill)
  if (P.st === 0) {
    if (now - P.chk > .25) { P.chk = now;
      let lead = null, la = 1e9;
      for (const o of vehicles) { if (o === v || o.hidden || !isFinite(o.x) || o.parked) continue; const dx = o.x - v.x, dz = o.z - v.z; if (dx * dx + dz * dz > 2500) continue;
        const r = lane(o, 45); if (r && r.a > 0 && r.dot > .8 && Math.abs(r.l) < 1.8 && r.a < la) { la = r.a; lead = o; } }
      const gap = lead ? la - (lead.hl || 3) - v.hl : 99, lv = lead ? Math.max(0, lead.v || 0) : 99;
      const slowLead = lead && gap < 28 && (lv < 1 || lv < cruise * .6) && cruise > 3 && !(lead._ps && lead._ps.st);
      P.slow = slowLead && P.lead === lead ? P.slow + .25 : 0; P.lead = slowLead ? lead : null;
      if (P.slow >= ((v.v || 0) > 3 ? .5 : 1.25)) {   // decide early while still rolling, so the move out happens on the move
        const W = (lead.hw || 1.3) + v.hw + .75, need = la + (lead.hl || 3) + v.hl + 10;
        if (zoneOk(need + 12) && clear(W, -v.hl - 5, need + 6, lead)) { P.st = 1; P.tgt = W; P.W = W; P.t = now; P.slow = 0; (window.PASS_LOG = window.PASS_LOG || []).push(vehicles.indexOf(v) + '>' + vehicles.indexOf(lead) + '@' + Math.round(v.x) + ',' + Math.round(v.z)); if (PASS_LOG.length > 60) PASS_LOG.shift(); }
      }
    }
  } else if (P.st === 1) {   // out on the right, passing
    const L = P.lead, r = L && !L.hidden ? lane(L, 60) : null;
    const past = !r || r.a + (L.hl || 3) < -v.hl - 4;   // its front is 4 m behind my tail
    const gone = r && r.a > 0 && (L.v || 0) > Math.max(cruise * .75, (v.v || 0) + .5);   // it has picked up speed again: no need to pass, drop back in behind it
    if (past || gone || now - P.t > 45) P.st = 2;
    else if (P.off > P.W - .3 && !clear(P.W, 0, v.hl + 8 + (v.v || 0) * 1.5, L) && r && r.a > 0) {   // something turned up on the right before we got alongside: tuck back in behind
      if (clear(0, -v.hl - 2, v.hl + 2, null)) P.st = 2; }
  }
  if (P.st === 2) { P.tgt = 0;   // pull back in once my lane is free beside and just ahead
    if (P.off > .2 && P.off > P.W - .3 && !clear(0, -v.hl - 1, v.hl + 6, null)) P.tgt = P.off;
    if (P.off < .03) { P.st = 0; P.off = 0; P.lead = null; } }
  const d0 = P.off; P.off += clamp(P.tgt - P.off, -rate * dt, rate * dt);
  const yaw = Math.atan2((P.off - d0) / Math.max(dt, 1e-3), Math.max(v.v || 0, 2)) * .9;
  return { off: P.off, look: P.st === 1 ? Math.max(P.off, P.tgt) : P.off, yaw: P.st ? yaw : 0, passing: P.st === 1 };
}
const offPt = (q, off) => [q[0] + q[3] * off, q[1] - q[2] * off];   // lane point shifted to the right by off
/* (v155) a walker hemmed in by waiting vehicles: step to the nearby free spot that is furthest from any vehicle (side-step, not just back) */
function npcEscape(n, ux, uz) {
  let best = [n.x - ux * 4, n.z - uz * 4], bs = -1;
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; for (const r of [3, 5]) { const x = n.x + Math.sin(a) * r, z = n.z + Math.cos(a) * r;
    if (typeof free === "function" && !free(x, z)) continue; if (vehicleHit(n.x + Math.sin(a) * .6, n.z + Math.cos(a) * .6, .5)) continue;
    let m = 99; for (const v of vehicles) { if (v.hidden) continue; const q = Math.hypot(v.x - x, v.z - z) - (v.hl || 3); if (q < m) m = q; }
    if (m > bs) { bs = m; best = [x, z]; } } }
  return best;
}
/* (v200) a vehicle held up by walkers standing / dawdling in its way for a few seconds: they step off its path (no endless standoff at the wharf head) */
function shooPeople(v, len = 14) {
  const f0 = Math.sin(v.heading), f1 = Math.cos(v.heading);
  for (const n of npcs) { if (!n.c || !n.c.group || !n.c.group.visible || n.still || n.ride) continue; const dx = n.x - v.x, dz = n.z - v.z, a = dx * f0 + dz * f1, l = dx * f1 - dz * f0;
    if (a > 0 && a < (v.hl || 3) + len && Math.abs(l) < (v.hw || 1.2) + 2.5) { n.path = [npcEscape(n, f0, f1)]; n.wait = 3 + Math.random() * 3; n.blk = 0; } }
}
function npcClear(x, z) { let m = 1e9; for (const v of vehicles) { if (v.hidden) continue; const q = Math.hypot(v.x - x, v.z - z); if (q < m) m = q; } return m; }   // distance to the nearest vehicle centre
function vehicleHit(x, z, r, skip) { // is the point inside a vehicle footprint (inflated by r)?
  for (const v of vehicles) {
    if (v === skip || v.hidden) continue;
    const dx = x - v.x, dz = z - v.z, s = Math.sin(v.heading), c = Math.cos(v.heading);
    if (Math.abs(dx * s + dz * c) < v.hl + r && Math.abs(dx * c - dz * s) < v.hw + r) return true;
  }
  return false;
}
function peopleList() {
  const out = [];
  if (mode === "play" && player.char && player.char.group.visible) out.push({ x: player.x, z: player.z, r: player.char.bike ? .9 : .4, person: true });
  for (const f of followers) if (f.c.group.visible) out.push({ x: f.x, z: f.z, r: f.c.bike ? .9 : .4, person: true });
  for (const n of npcs) out.push({ x: n.x, z: n.z, r: .4, person: true });
  return out;
}
/* nearest obstacle in a vehicle's path: fx,fz = travel direction, half = half-width of the corridor */
function clearAhead(v, fx, fz, half, range) {
  let dist = Infinity, person = false;
  const list = peopleList().concat(vehicles.filter(o => o !== v && !o.hidden).map(o => ({ x: o.x, z: o.z, r: o.hw, hl: o.hl, h: o.heading })));
  for (const o of list) {
    const rx = o.x - v.x, rz = o.z - v.z, a = rx * fx + rz * fz - (o.hl || 0) - v.hl, l = rx * fz - rz * fx;
    if (a < -1 || a > range) continue;
    if (o.h !== undefined && Math.sin(o.h) * fx + Math.cos(o.h) * fz < -.5 && a > 5) continue;   // oncoming traffic in the other lane seen across a bend: not in the way
    if (Math.abs(l) < half + o.r) { if (a < dist) { dist = Math.max(0, a); person = !!o.person; } }
  }
  return { dist, person };
}
/* ---------- trucks running along the internal road ---------- */
function buildTrucks() {
  const mk = (c) => {
    const g = new THREE.Group(), m = x => new THREE.MeshLambertMaterial({ color: x });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.8, 2.4), m(0xe9e6dc)); cab.position.set(0, 2.2, -7.2);
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.3, .9, .05), m(0x22333d)); win.position.set(0, 2.9, -8.42);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, .5, 14), m(0x3a3f44)); chassis.position.set(0, 1, 0);
    const cont = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.59, 12.1), m(c)); cont.position.set(0, 2.55, 1);
    const tail = new THREE.MeshLambertMaterial({ color: 0xa01f1f }); const tlm = new THREE.Mesh(new THREE.BoxGeometry(2.2, .2, .06), tail); tlm.position.set(0, 1.3, 7.04);
    g.add(cab, win, chassis, cont, tlm); g.userData.tail = tail;
    for (const [x, z] of [[-1.1, -7], [1.1, -7], [-1.1, 3], [1.1, 3], [-1.1, 5], [1.1, 5]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .4, 10), m(0x1d2124)); w.rotation.z = Math.PI / 2; w.position.set(x, .5, z); g.add(w); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
  };
  // keep right both ways: come in along Nguyễn Trọng Kỷ, through the port gate, out to the wharf, turn round there, back out through the gate onto NTK.
  // The turn at the far end of NTK is out of sight: trucks are hidden on the first / last stretch of the loop.
  // the loop runs on along the wharf deck to the ships (ảnh cầu cảng): west tail to Bến 3 vạn (stone dropped at the piles by the crawler cranes), east tail to Bến 5 vạn (beside the crawler cranes)
  const L0 = SITE.ntk.slice(0, -1).concat(SITE.portRoad.slice(0, -1));
  const TAILS = { W: [[-80.3, -932.2], [-162, -932.2], [-166, -932.2]], E: [[-80.3, -921], [86, -921], [90, -921]] };   /* last point is dropped by the lane offset */
  const LOAD = { W: [[-108, -935], [-140, -935]], E: [[66, -923.8], [20, -923.8]] };   // stop spots on the lane: by the stone piles (Bến 3 vạn) / beside a crawler crane
  const lanes = tail => { const L = L0.concat(TAILS[tail]); return [laneLine(L).slice(0, -1), laneLine(L.slice().reverse()).slice(1)]; };   /* (v162) 3.3 m lanes on the widened port road */
  const mkRoute = (o, b) => {
    const loop = roundCorners(o.concat(b), 13, true, 16), segs = []; let total = 0;
    for (let i = 0; i < loop.length; i++) { const a = loop[i], c = loop[(i + 1) % loop.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l > .01) { segs.push({ a, b: c, L: l, s: total }); total += l; } }
    const at = (d) => { d = ((d % total) + total) % total; let lo = 0, hi = segs.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (segs[mid].s <= d) lo = mid; else hi = mid - 1; } const s = segs[lo]; const t = (d - s.s) / s.L; return { x: s.a[0] + (s.b[0] - s.a[0]) * t, z: s.a[1] + (s.b[1] - s.a[1]) * t, dx: s.b[0] - s.a[0], dz: s.b[1] - s.a[1] }; };
    const dOf = (x, z) => { let best = 1e9, bd = 0; for (let d = 0; d < total; d += .5) { const q = at(d), e = Math.hypot(q.x - x, q.z - z); if (e < best) { best = e; bd = d; } } return bd; };
    /* (v114) body between the two axles: front axle on the path at d + wb/2, rear at d - wb/2, so the truck swings round a corner like a real one */
    const pose = (d, wb) => { const f = at(d + wb / 2), r = at(d - wb / 2), dx = f.x - r.x, dz = f.z - r.z, l = Math.hypot(dx, dz) || 1; return { x: (f.x + r.x) / 2, z: (f.z + r.z) / 2, dx: dx / l, dz: dz / l }; };
    const dir = d => { const p = at(d - 2), q = at(d + 2); return Math.atan2(q.x - p.x, q.z - p.z); };
    const bend = (d, look = 28) => { let w = 99; const h0 = dir(d); for (let s = 4; s <= look; s += 4) { const a = Math.abs(Math.atan2(Math.sin(dir(d + s) - h0), Math.cos(dir(d + s) - h0))); if (a > .06) { const vc = Math.sqrt(1.3 * s / a); w = Math.min(w, Math.sqrt(vc * vc + 2 * 1.1 * Math.max(0, s - 8))); } } return Math.max(2.2, w); };
    return { at, total, dOf, pose, bend, stops: [] };
  };
  // pull off the lane into a station (trạm cân / trạm rửa xe) and back: lane point at zIn, station line x from zs1 to zs2, lane point at zOut
  const detour = (pts, zIn, zs1, zs2, zOut, x) => {
    const dir = Math.sign(zOut - zIn), inside = p => (p[1] - zIn) * dir > 0 && (p[1] - zOut) * dir < 0, res = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[i + 1]; if (!inside(a)) res.push(a); if (!b) break;
      for (const [zz, add] of [[zIn, z => [[lx(a, b, z), z], [Array.isArray(x) ? x[0] : x, zs1], [Array.isArray(x) ? x[1] : x, zs2]]], [zOut, z => [[lx(a, b, z), z]]]])
        if ((a[1] - zz) * (b[1] - zz) < 0) res.push(...add(zz));
    }
    return res;
  };
  const lx = (a, b, z) => a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]);
  // stations (ảnh hiện trường): Trạm cân 1 on the way in (plate x -9.2), Trạm cân 2 (x 15.4) and the wash bay (x 11.8) on the way out
  const T3 = tc3Line(), TC3 = [T3[0][1] + 22, T3[0][1], T3[1][1], T3[1][1] - 20, [T3[0][0], T3[1][0]], (T3[0][1] + T3[1][1]) / 2, (T3[0][0] + T3[1][0]) / 2];   // (v136) Trạm cân 3 opposite Bãi Dăm Đại Thắng: every truck coming in is weighed here before the wharf
  const TC1 = [-176, -194, -232, -252, -9.2, -213], TC2 = [-262, -236, -190, -172, 15.4, -213], WASH = [-128, -116, -84, -72, 11.8, -100];
  // (v199) no overtaking past the weighbridges / wash bay: trucks queue there and turn off to the right across the shoulder
  window.PASS_NO = [[TC3[6], TC3[5], 70], [-9.2, -213, 70], [15.4, -213, 70], [11.8, -100, 55]];
  const route = (inS, outS, tail, spot) => { let [o, b] = lanes(tail); for (const st of inS) o = detour(o, ...st.slice(0, 5)); for (const st of outS) b = detour(b, ...st.slice(0, 5));
    const R = mkRoute(o, b); for (const st of inS.concat(outS)) R.stops.push({ d: R.dOf(Array.isArray(st[4]) ? st[6] : st[4], st[5]), wash: st === WASH });
    const lp = LOAD[tail][spot]; R.stops.push({ d: R.dOf(lp[0], lp[1]), load: true }); R.stops.sort((a, c) => a.d - c.d); return R; };
  const ROUTES = [], NOSCALE = [], ALT = new Map();   // (v172, ledat) only stone and cement trucks go over the weighbridges; the others (concrete mixers, lowboys) drive past them   // ALT: same loop without the wash bay, used when the bay is taken (the truck keeps to the left of it and drives on)
  for (const [tail, spot] of [["W", 0], ["E", 0], ["W", 1], ["E", 1]]) { const r1 = route([TC3], [TC2, WASH], tail, spot), r2 = route([TC3], [WASH], tail, spot), r3 = route([TC3], [], tail, spot);
    ROUTES.push([route([TC1, TC3], [], tail, spot), r1, r2, r3]); ALT.set(r1, route([TC3], [TC2], tail, spot)); ALT.set(r2, r3); NOSCALE.push(route([], [], tail, spot)); }
  var WASH_N = 0;
  // obstacles along the truck's own (curved) path, not a straight corridor: so a bend does not make it stop for people or traffic beside the road
  const pathAhead = (v, half, range) => {
    const list = peopleList().concat(vehicles.filter(o => o !== v && !o.hidden));
    for (let s = 0; s <= range; s += 1.5) {
      const q = v.R.at(v.d + v.hl + s), ql = Math.hypot(q.dx, q.dz) || 1, qx = q.x - q.dz / ql * (v.offX !== undefined ? v.offX : (v.off || 0)), qz = q.z + q.dx / ql * (v.offX !== undefined ? v.offX : (v.off || 0));
      for (const o of list) {
        if (o.person) { if (Math.hypot(o.x - qx, o.z - qz) < half + o.r) return { dist: s, person: true }; continue; }
        const oc = Math.sin(o.heading) * q.dx / ql + Math.cos(o.heading) * q.dz / ql; if (oc < -.5 && s > 5) continue;   // oncoming, other lane
        const dx = qx - o.x, dz = qz - o.z, sn = Math.sin(o.heading), cs = Math.cos(o.heading);
        if (Math.abs(dx * sn + dz * cs) < o.hl + .5 && Math.abs(dx * cs - dz * sn) < o.hw + half - .3 + (o === car && car.ride ? 1.2 : 0)) return { dist: s, person: false };   /* keep well clear of the visitors' car: its lane line differs a little on bends */
      }
    }
    return { dist: Infinity, person: false };
  };
  // barrier on the truck's path: slow down, stop in front of the arm, the guard lifts it, roll through
  const truckBarrier = (v) => {
    if (v.bar && v.d - v.hl > v.barS + 1) v.bar = null;   // tail is through: the arm may come down
    if (v.bar) { const front = v.barS - v.d - v.hl; if (front > -.5 && v.bar.a < 1.1) return clamp((front - 1.2) * .8, 0, 99); return 3.2; }
    for (let s = 0; s <= 40; s += 1) {
      const q = v.R.at(v.d + v.hl + s);
      for (const b of BARRIERS) if (Math.hypot(q.x - b.x, q.z - b.z) < 3.2) { v.bar = b; v.barS = v.d + v.hl + s; return truckBarrier(v); }
    }
    return 99;
  };
  const HIDE = 60, vis = v => { const T = v.R.total, d = ((v.d % T) + T) % T; return d > HIDE && d < T - HIDE; };
  /* (v65) more dump trucks bringing stone into the port (they leave empty), fewer cement trucks: 1 bulk tanker + 1 flatbed of cement bags */
  [[VEH.sinoDump, .02], [VEH.fotonDump, .11], [VEH.tanker, .2], [VEH.sinoDump, .29], [VEH.dongfeng, .38], [VEH.sinoDump, .47], [VEH.fotonDump, .56], [VEH.howoFlat, .65], [VEH.sinoDump, .74], [VEH.dongfeng, .83], [VEH.fotonDump, .92], [VEH.mixer, .155], [VEH.mixer, .515], [VEH.mixer, .875], [VEH.lowboy, .245], [VEH.lowboy, .7]].forEach(([make, f], idx) => {   /* (v159) + 3 Dacinco concrete mixers */
    const R = (make === VEH.mixer || make === VEH.lowboy) ? NOSCALE[idx % 4] : ROUTES[idx % 4][[0, 1, 2, 3, 0, 1, 3, 2, 1, 3, 0, 3, 3, 3, 3, 3][idx]], off = R.total * f;
    const r = make(); r.g.userData.dyn = true; scene.add(r.g); const g = r.g, tl = r.tail;
    const v = { truck: true, x: 0, z: 0, heading: 0, hl: r.hl, hw: 1.3, v: 6, d: off, blocked: 0, honk: 0, R, done: {}, wait: 0 };
    { const ls = R.stops.find(q => q.load); v.empty = !!ls && (off % R.total) > ls.d; }   // (v168) inbound through the gate = loaded, outbound after unloading at the ship = empty
    vehicles.push(v);
    anim.push((t, dt) => {
      const p = v.R.pose(v.d, v.hl * 1.1), fx = p.dx, fz = p.dz;
      let offT = 0;   // move over to pass the company car when it is parked at the kerb
      if (!car.ride && car.g && car.g.visible) { const rx = car.x - p.x, rz = car.z - p.z, al = rx * fx + rz * fz, l = rx * fz - rz * fx; if (al > -12 && al < 40 && l > -.8 && l < 2.9) offT = 2.9 - l; }   // parked company car (office, gate, roadside): ease round it   (v166: only when it is shown; the hidden car made trucks swerve round nothing at the office)
      v.off = (v.off || 0) + clamp(offT - (v.off || 0), -1.2 * dt, 1.2 * dt);
      // (v199, ledat) vượt phải: overtake a slow / waiting vehicle ahead on the right where the road allows
      const PS = passRight(v, s => { const q = v.R.at(v.d + s), l = Math.hypot(q.dx, q.dz) || 1, ux = q.dx / l, uz = q.dz / l; return [q.x - uz * v.off, q.z + ux * v.off, ux, uz]; },
        Math.min(7, v.R.bend(v.d)), len => {
          if (v.wait > 0 || v.bar || v.hidden || v.toWash) return false;
          const T = v.R.total, lap = Math.floor(v.d / T), dl = v.d - lap * T; if (dl < HIDE + 10 || dl + len > T - HIDE - 10) return false;
          for (let k = 0; k < v.R.stops.length; k++) { if (v.done[k] === lap) continue; const to = v.R.stops[k].d - dl; if (to > -8 && to < len + 30) return false; }
          if (v.R.bend(v.d, Math.min(60, len + 10)) < 6) return false;
          for (let s = 0; s <= len + 25; s += 4) { const q = v.R.at(v.d + s); if (Math.abs(q.x) < 30 && Math.abs(q.z) < 30) return false;   // port gate
            if (q.z < -885) return false;                                                                     // (v200) wharf head junction and the whole deck (turning loops at the ends): no overtaking
            if (PASS_NO.some(n => Math.hypot(q.x - n[0], q.z - n[1]) < n[2])) return false;
            for (const b of BARRIERS) if (Math.hypot(q.x - b.x, q.z - b.z) < 16) return false; }
          return true; }, dt);
      v.offX = v.off - PS.look;
      const ahead = pathAhead(v, 1.7, 32);
      let want = Math.min(ahead.dist < Infinity ? clamp((ahead.dist - 10) * .7, 0, 7) : 7, truckBarrier(v), v.R.bend(v.d));   // (v114) ease off before a bend, pick up again on the way out
      // junction where the approach meets the deck: trucks turning in/out cross each other's lanes, so only one direction at a time may be in it
      { const inJ = (x, z) => x > -99 && x < -63 && z < -897 && z > -943; v.inJ = inJ(v.x, v.z);
        if (!v.inJ) for (let s = 0; s <= 12; s += 1) { const q = v.R.at(v.d + v.hl + s); if (!inJ(q.x, q.z)) continue;
          if (vehicles.some(o => o !== v && o.truck && !o.hidden && o.inJ && Math.abs(Math.atan2(Math.sin(o.heading - v.heading), Math.cos(o.heading - v.heading))) > .5)) want = Math.min(want, clamp((s - 1.5) * .7, 0, 99));
          else v.inJ = true;   // (v199) claim the junction as soon as it is free, so a truck arriving the other way in the same moment waits (no nose-to-nose in it)
          break; } }
      // wash bay: only one truck at a time. When it is taken, the next truck does not queue on the lane: it stays in the through lane (left of the bay) and drives on.
      { if (!v.R0) v.R0 = v.R; const T = v.R.total, lap = Math.floor(v.d / T), dl = v.d - lap * T;
        if (v.R === v.R0 && ALT.has(v.R) && !v.toWash && v.decided !== lap) { const ws = v.R.stops.find(s => s.wash), to = ws.d - dl;
          if (to > 40 && to < 62) { v.decided = lap; if (WASH_N > 0 || vehicles.some(o => o !== v && o.toWash)) { const a = ALT.get(v.R), q = v.R.at(v.d); v.d = a.dOf(q.x, q.z); v.R = a; v.done = {}; } else v.toWash = true; } }
        if (v.R !== v.R0 && dl > T - HIDE + 5 && dl < T - HIDE + 25) { const q = v.R.at(v.d); v.R = v.R0; v.d = v.R.dOf(q.x, q.z); v.done = {}; v.decided = -1; } }
      // station stop: pull onto the scale / into the wash bay (1-2 min), the scale ~1 min, then drive on
      { const T = v.R.total, lap = Math.floor(v.d / T), dl = v.d - lap * T;
        for (let k = 0; k < v.R.stops.length; k++) { const st = v.R.stops[k]; if (v.done[k] === lap) continue; const to = st.d - dl; if (to < -3 || to > 45) continue;
          if (v.wait > 0) { if (t >= v.wait) { v.done[k] = lap; v.wait = 0; if (st.load) v.empty = true;   /* (v168, ledat) trucks come IN through the port gate loaded, unload at the ship, and leave the port empty */ if (st.wash) { WASH_N = Math.max(0, WASH_N - 1); v.toWash = false; } } else want = 0; break; }
          want = Math.min(want, clamp(to * .7, 0, 99), 2.5 + to * .25); if (to < .4 && v.v < .3) { v.wait = t + (st.wash ? 60 + Math.random() * 60 : st.load ? 40 + Math.random() * 30 : 55 + Math.random() * 10); /* scale ~1 min, wash 1-2 min, loading at the ship 40-70 s */ if (st.wash) WASH_N++; } break; } }
      if (v.wait > 0) want = 0; window.WASH_BUSY = WASH_N > 0;
      want = sweepYield(v, want);
      v.v += clamp(want - v.v, -6 * dt, 1.6 * dt);
      v.d += v.v * dt;
      v.blocked = v.v < .3 && ahead.dist < Infinity ? v.blocked + dt : 0;
      if (v.blocked > 2.2 && ahead.person && t - v.honk > 6) { v.honk = t; if (Math.hypot(v.x - player.x, v.z - player.z) < 90) sfx.horn("truck"); shooPeople(v); }
      v.x = p.x - fz * (v.off - PS.off); v.z = p.z + fx * (v.off - PS.off); v.heading = Math.atan2(fx, fz) + PS.yaw;
      g.position.copy(V3(v.x, 0, v.z)); g.rotation.y = -v.heading;
      v.hidden = !vis(v); g.visible = !v.hidden; if (v.hidden && v.d % v.R.total > v.R.total / 2) v.empty = false;   // out of sight at the far end of NTK: the next trip comes in loaded
      if (r.load) r.load.visible = !v.empty;
      if (v.hidden) return;
      if (r.spin) r.spin(Math.min(dt, .1));
      tl.emissive.setHex(want < v.v - .5 || v.v < .3 ? 0x991111 : 0x000000);
      if (Math.random() < dt * (v.v > .5 ? 3 : 1)) puff(v.x + fx * (v.hl - 3) + fz * 1.0, 4.2, v.z + fz * (v.hl - 3) - fx * 1.0, 0x555555, 1.1, 2.2, 0, 1.2, 0, .35);
      if (v.v > 3 && Math.random() < dt * 4 && Math.abs(p.z) > 60) puff(v.x - fx * v.hl, .5, v.z - fz * v.hl, 0xcdbb96, 2.2, 2.5, 0, .4, 0, .25);
    });
  });
}

/* ---------- characters ---------- */
/* (v169) orange work jacket texture for the lathe torso (u 0 = front after the torso is turned round, v by profile point):
   placket and chest pockets in front, lime reflective bands round the chest / shoulders and the hem, "CẢNG CAM RANH" across the back */
function coverallMat(P) {
  const C = makeCharacter.cov || (makeCharacter.cov = {}), key = (P.blueUnder ? "b" : "") + (P.gaiter ? "g" : "");
  if (C[key]) return C[key];
  const t = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = "#f06a1c"; g.fillRect(0, 0, w, h);
    const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(.25, "rgba(0,0,0,.06)"); sh.addColorStop(.5, "rgba(0,0,0,0)"); sh.addColorStop(.75, "rgba(0,0,0,.06)"); sh.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sh; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(120,40,0,.16)"; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, 60 + Math.random() * 180, 1, 14 + Math.random() * 20);   // creases
    // placket (front centre wraps the seam) + buttons, collar V with dark undershirt
    g.fillStyle = "rgba(110,40,0,.45)"; g.fillRect(0, 30, 3, h); g.fillRect(w - 3, 30, 3, h);
    g.fillStyle = P.blueUnder ? "#2f72c4" : "#1b1c1e"; g.beginPath(); g.moveTo(-1, 0); g.lineTo(24, 0); g.lineTo(-1, 46); g.fill(); g.beginPath(); g.moveTo(w + 1, 0); g.lineTo(w - 24, 0); g.lineTo(w + 1, 46); g.fill();
    // chest pockets with flaps
    for (const x of [44, w - 44]) { g.fillStyle = "rgba(110,40,0,.35)"; g.fillRect(x - 24, 130, 48, 46); g.fillStyle = "#f37526"; g.fillRect(x - 22, 132, 44, 42); g.fillStyle = "rgba(110,40,0,.4)"; g.fillRect(x - 24, 128, 48, 9); }
    // reflective bands: chest / upper back, and jacket hem
    const band = y => { g.fillStyle = "#d6ef3c"; g.fillRect(0, y, w, 13); g.fillStyle = "#c4cac9"; g.fillRect(0, y + 4, w, 5); };
    band(110); band(206);
    // back print
    g.fillStyle = "#fbfbf7"; g.font = '700 30px "Be Vietnam Pro", "Segoe UI", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CẢNG CAM RANH", w / 2, 150, 128);
    g.fillStyle = "rgba(110,40,0,.35)"; g.fillRect(w / 2 - 1, 0, 2, 22);   // back yoke seam
  });
  return (C[key] = new THREE.MeshLambertMaterial({ map: t }));
}
/* (v223) per-role torso textures (front centre wraps the u-seam, as coverallMat): shirt placket + buttons, pockets, lanyard ID card,
   guard badge / name tag / BẢO VỆ back print, suit jacket with lapels, shirt, tie and pocket square, hi-vis vest with zip and bands */
function torsoMat(type, P) {
  const C = makeCharacter.tor || (makeCharacter.tor = {});
  if (C[type]) return C[type];
  const hex = c => "#" + new THREE.Color(c).getHexString(), dk = (c, k) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
  const base = hex(P.shirt), FONT = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const t = canvasTex(512, 256, (g, w, h) => {
    const F = fn => { for (const cx of [0, w]) { g.save(); g.translate(cx, 0); fn(); g.restore(); } };   // draw around the front centre (x 0)
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, "rgba(255,255,255,.05)"); sh.addColorStop(.25, "rgba(0,0,0,.07)"); sh.addColorStop(.5, "rgba(0,0,0,0)"); sh.addColorStop(.75, "rgba(0,0,0,.07)"); sh.addColorStop(1, "rgba(255,255,255,.05)"); g.fillStyle = sh; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,0,0,.07)"; g.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = 120 + Math.random() * 110; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + 10, x + 2 - Math.random() * 8, y + 22); g.stroke(); }   // folds
    if (P.suit) {
      const jk = dk(P.shirt, .78);
      F(() => {
        g.fillStyle = P.noTie ? "#f2ece4" : "#f7f7f4"; g.beginPath(); g.moveTo(-30, 26); g.lineTo(30, 26); g.lineTo(0, 150); g.fill();   // shirt / blouse V
        if (!P.noTie) { g.fillStyle = "#9b2a2f"; g.beginPath(); g.moveTo(-6, 44); g.lineTo(6, 44); g.lineTo(4, 54); g.lineTo(9, 146); g.lineTo(0, 158); g.lineTo(-9, 146); g.lineTo(-4, 54); g.fill();
          g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 2; for (let y = 64; y < 146; y += 12) { g.beginPath(); g.moveTo(-8, y + 6); g.lineTo(8, y); g.stroke(); } }
        for (const s of [-1, 1]) {   // notched lapels
          g.fillStyle = jk; g.beginPath(); g.moveTo(s * 30, 22); g.lineTo(s * 52, 40); g.lineTo(s * 44, 70); g.lineTo(s * 56, 78); g.lineTo(s * 4, 166); g.lineTo(s * 1, 152); g.fill();
          g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s * 56, 78); g.lineTo(s * 4, 166); g.stroke();
          g.strokeStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.moveTo(s * 40, 196); g.lineTo(s * 74, 194); g.stroke();   // hip welt pockets
        }
        g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(-1, 166, 2, 90);
        g.fillStyle = "#15181c"; for (const y of [176, 206]) { g.beginPath(); g.arc(4, y, 4, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.moveTo(40, 108); g.lineTo(72, 106); g.stroke();   // breast pocket
        if (!P.noTie) { g.fillStyle = "#f7f7f4"; g.beginPath(); g.moveTo(44, 107); g.lineTo(52, 94); g.lineTo(58, 104); g.lineTo(64, 96); g.lineTo(68, 106); g.fill(); }
        else { g.fillStyle = "#d9b23a"; g.beginPath(); g.arc(-50, 98, 5, 0, Math.PI * 2); g.fill(); }   // brooch
      });
      g.strokeStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, 256); g.stroke();   // back seam
    } else {
      const seam = dk(P.shirt, .8);
      F(() => {
        g.fillStyle = seam; g.fillRect(-1, 34, 2, 222); g.fillRect(9, 34, 1.5, 222);   // placket
        g.fillStyle = P.shirt === 0xf7f7f4 || P.shirt === 0xf3f3ef || P.shirt === 0xf6f6f2 || P.shirt === 0xf0f0ec ? "#dcdcd6" : "#f1f3f4";
        for (let y = 58; y < 236; y += 30) { g.beginPath(); g.arc(4.5, y, 3.2, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = dk(P.skin || 0xd9a77e, .95); g.beginPath(); g.moveTo(-12, 18); g.lineTo(12, 18); g.lineTo(0, 46); g.fill();   // open neck
        const pocket = (x, flap) => { g.strokeStyle = seam; g.lineWidth = 1.6; g.strokeRect(x - 18, 96, 36, 40); if (flap) { g.fillStyle = seam; g.beginPath(); g.moveTo(x - 19, 94); g.lineTo(x + 19, 94); g.lineTo(x + 19, 104); g.lineTo(x, 110); g.lineTo(x - 19, 104); g.fill(); g.fillStyle = "#e6e2d6"; g.beginPath(); g.arc(x, 105, 2.4, 0, Math.PI * 2); g.fill(); } };
        if (type === "bao-ve") {
          pocket(44, true); pocket(-44, true);
          g.fillStyle = "#d9b23a"; g.beginPath(); g.moveTo(44, 64); g.lineTo(58, 70); g.lineTo(56, 84); g.lineTo(44, 92); g.lineTo(32, 84); g.lineTo(30, 70); g.fill();   // badge
          g.fillStyle = "#b8262c"; g.beginPath(); g.arc(44, 77, 5, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#16191e"; g.fillRect(-64, 78, 40, 12); g.fillStyle = "#f2f2ee"; g.font = '700 9px ' + FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BẢO VỆ", -44, 84.5);
          g.fillStyle = "#22406e"; g.fillRect(-90, 40, 6, 200); g.fillRect(84, 40, 6, 200);   // side seams darker
        } else if (!P.vest) pocket(40, false);
        if (/^nv-/.test(type)) {   // lanyard + ID card
          g.strokeStyle = "#1f5f9e"; g.lineWidth = 4; g.beginPath(); g.moveTo(-24, 22); g.lineTo(-4, 148); g.moveTo(24, 22); g.lineTo(4, 148); g.stroke();
          g.fillStyle = "#fbfbf8"; g.fillRect(-16, 146, 32, 44); g.fillStyle = "#1f5f9e"; g.fillRect(-16, 146, 32, 11);
          g.fillStyle = "#9aa7b4"; g.fillRect(-9, 161, 18, 16); g.fillStyle = "#555"; g.fillRect(-11, 181, 22, 2.5);
        }
      });
      if (type === "bao-ve") { g.fillStyle = "#1f2c44"; g.font = '800 40px ' + FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BẢO VỆ", w / 2, 120, 150); g.font = '700 16px ' + FONT; g.fillText("SECURITY", w / 2, 152); }
      g.strokeStyle = seam; g.lineWidth = 1.2; g.beginPath(); g.moveTo(w / 2 - 70, 70); g.quadraticCurveTo(w / 2, 82, w / 2 + 70, 70); g.stroke();   // back yoke
    }
  });
  return (C[type] = new THREE.MeshLambertMaterial({ map: t }));
}
function vestMat(c) {
  const C = makeCharacter.vst || (makeCharacter.vst = {});
  if (C[c]) return C[c];
  const t = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = "#" + new THREE.Color(c).getHexString(); g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,.06)"; for (let i = 0; i < w; i += 6) g.fillRect(i, 0, 1, h);   // mesh weave
    const band = y => { g.fillStyle = "#8c9296"; g.fillRect(0, y - 1, w, 16); g.fillStyle = "#e4e9ea"; g.fillRect(0, y + 2, w, 10); };
    band(150); band(196);
    for (const cx of [0, w]) {   // V neck cut-out + zip (alphaTest)
      g.save(); g.translate(cx, 0); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(-40, 0); g.lineTo(40, 0); g.lineTo(0, 120); g.fill();
      g.globalCompositeOperation = "source-over"; g.fillStyle = "#6a6f72"; g.fillRect(-1.5, 118, 3, 138); g.restore();
    }
    for (const s of [-1, 1]) { g.fillStyle = "#8c9296"; g.fillRect(w / 2 + s * 70 - 7, 0, 14, 150); g.fillStyle = "#e4e9ea"; g.fillRect(w / 2 + s * 70 - 4, 0, 8, 150); }   // back braces
    g.fillStyle = "#1c2430"; g.font = '800 26px "Be Vietnam Pro", "Segoe UI", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CẢNG CAM RANH", w / 2, 110, 120);
  });
  return (C[c] = new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }));
}
/* (v169) a standing / crouching port worker placed as scenery (wharf.js, port.js): the full character in the crew suit with a few poses */
function placeWorker(x, z, rot, pose = 0, k = 0) {
  const c = makeCharacter(["cn-cang", "cn-cang-2", "cn-cang-3"][k % 3]), p = c.parts, el = sh => sh.children.find(o => o.isGroup);
  c.group.position.copy(V3(x, 0, z)); c.group.rotation.y = rot;
  if (pose === 1) {   // crouching (checking lashings / a hose)
    for (const [L, s] of [[p.lLeg, 1], [p.rLeg, -1]]) { L.rotation.x = -1.35; L.rotation.z = s * .12; L.userData.knee.rotation.x = 2.25; }
    c.group.position.y = -.4; p.body.rotation.x = .25; p.lArm.rotation.x = -.9; p.rArm.rotation.x = -1.1; el(p.lArm).rotation.x = -.6; el(p.rArm).rotation.x = -.5;
  } else if (pose === 2) {   // hands clasped in front (standing by at the berth, as in the photo)
    for (const [A, s] of [[p.lArm, 1], [p.rArm, -1]]) { A.rotation.x = -.25; A.rotation.z = s * -.12; el(A).rotation.x = -1.05; el(A).rotation.z = s * .35; }
  } else if (pose === 3) {   // pointing / signalling to a driver
    p.rArm.rotation.x = -1.35; p.rArm.rotation.z = -.25; el(p.rArm).rotation.x = -.1; p.lArm.rotation.z = .1;
  } else { p.lArm.rotation.z = .08; p.rArm.rotation.z = -.08; el(p.lArm).rotation.x = -.25; }
  scene.add(c.group); return c;
}
function makeCharacter(type) {
  const g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c });
  const parts = {};
  if (type === "hai-au") {
    const body = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 12), m(0xf7f7f4)); body.scale.set(1, 1.15, 1.2); body.position.y = .95;
    const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12), m(0xffffff)); head.position.set(0, 1.62, -.08);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(.08, .32, 8), m(0xf2a13a)); beak.rotation.x = -Math.PI / 2; beak.position.set(0, 1.58, -.42);
    const eyeG = new THREE.SphereGeometry(.045, 8, 6);
    const e1 = new THREE.Mesh(eyeG, m(0x15191c)); e1.position.set(-.13, 1.7, -.3); const e2 = e1.clone(); e2.position.x = .13;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.24, .27, .14, 16), m(0x1f3f66)); cap.position.set(0, 1.9, -.05);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(.36, .03, .2), m(0x14263d)); visor.position.set(0, 1.84, -.28);
    const wingG = new THREE.BoxGeometry(.1, .5, .7);
    const wl = new THREE.Group(), wr = new THREE.Group();
    const w1 = new THREE.Mesh(wingG, m(0x9aa6ae)); w1.position.y = -.22; wl.add(w1); wl.position.set(-.45, 1.12, 0);
    const w2 = w1.clone(); wr.add(w2); wr.position.set(.45, 1.12, 0);
    const legG = new THREE.CylinderGeometry(.04, .04, .5, 6);
    const ll = new THREE.Group(), lr = new THREE.Group();
    const l1 = new THREE.Mesh(legG, m(0xf2a13a)); l1.position.y = -.25; const f1 = new THREE.Mesh(new THREE.BoxGeometry(.2, .05, .26), m(0xf2a13a)); f1.position.set(0, -.5, -.08); ll.add(l1, f1); ll.position.set(-.16, .55, 0);
    const l2 = l1.clone(), f2 = f1.clone(); lr.add(l2, f2); lr.position.set(.16, .55, 0);
    g.add(body, head, beak, e1, e2, cap, visor, wl, wr, ll, lr);
    Object.assign(parts, { lArm: wl, rArm: wr, lLeg: ll, rLeg: lr, body, bird: true });
  } else {
    const P = {
      "khach": { shirt: 0x2d3846, pants: 0x2d3846, helmet: 0xf5f5f2, suit: true, skin: 0xe2b48c, hair: 0x2a1d16 },
      "can-bo": { shirt: 0x1f5f86, pants: 0x1c2a44, helmet: 0xf4c02e, vest: 0xf2873a, skin: 0xd9a77e, hair: 0x1d1612 },
      "can-bo-nu": { shirt: 0x1f5f86, pants: 0x1c2a44, helmet: 0xf4c02e, vest: 0xf2873a, skin: 0xe9c09c, hair: 0x1a1210, longHair: true, slim: true },
      "khach-nu-vest": { shirt: 0x2d3846, pants: 0xe3b996, skirt: 0x2d3846, shoes: 0x16181b, helmet: 0xf5f5f2, suit: true, noTie: true, skin: 0xe9c09c, hair: 0x1a1210, longHair: true, slim: true },
      "bao-ve": { shirt: 0x8fb3d9, pants: 0x1f2c44, guardCap: true, skin: 0xd09a72, hair: 0x1d1612 },
      "nv-nu": { shirt: 0xf7f7f4, pants: 0xe3b996, skirt: 0x16181b, shoes: 0x16181b, skin: 0xe9c09c, hair: 0x1a1210, longHair: true },
      "nv-nam": { shirt: 0xf7f7f4, pants: 0x15171a, skin: 0xd9a77e, hair: 0x1d1612 },
      "nv-nam-troc": { shirt: 0xf7f7f4, pants: 0x15171a, skin: 0xd09a72, bald: true },
      "khach-nu": { shirt: 0xf0f0ec, pants: 0x2d4a73, helmet: 0xf5f5f2, vest: 0xc8e64a, skin: 0xe9c09c, hair: 0x231711, ponytail: true },
      "ky-su": { shirt: 0xf3f3ef, pants: 0x283a57, helmet: 0xf5f5f2, vest: 0xf2873a, skin: 0xd9a77e, hair: 0x1d1612 },
      "thuyen-truong": { shirt: 0xf6f6f2, pants: 0x1c2a44, cap: true, skin: 0xd8a47c, hair: 0x6f6a66 },
      "cong-nhan": { shirt: 0xe36a24, pants: 0xe36a24, helmet: 0xf4c02e, vest: 0xd9e94a, skin: 0xc99069, hair: 0x1d1612 },
      /* (v169, ảnh ledat) Cảng Cam Ranh wharf crew: orange coverall-style suit (jacket + trousers) with lime reflective bands, white "CẢNG CAM RANH"
         on the back, chest pockets, cargo pockets, white hard hat with a green band, dark undershirt or neck gaiter, dark work shoes */
      "cn-cang": { shirt: 0xf06a1c, pants: 0xf06a1c, helmet: 0xf7f7f4, coverall: true, skin: 0xc99069, hair: 0x1d1612, shoes: 0x2b2d30 },
      "cn-cang-2": { shirt: 0xf06a1c, pants: 0xf06a1c, helmet: 0xf7f7f4, coverall: true, gaiter: true, skin: 0xb98762, hair: 0x1d1612, shoes: 0x3a3632 },
      "cn-cang-3": { shirt: 0xf06a1c, pants: 0xf06a1c, helmet: 0xf7f7f4, coverall: true, blueUnder: true, skin: 0xd09a72, hair: 0x1d1612, shoes: 0xd9cdb6 }
    }[type] || {};
    /* (v121) rounded human: shaped torso, shoulders, knees and elbows, face with eyes, brows and mouth, hair that covers the back of the head */
    const HG = makeCharacter.G || (makeCharacter.G = (() => {
      const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
      return {
        torso: lathe([[.0, -.29], [.17, -.28], [.175, -.2], [.163, -.08], [.185, .05], [.212, .16], [.212, .22], [.175, .265], [.1, .285], [.0, .29]], 12),
        hips: lathe([[.0, -.12], [.15, -.12], [.19, -.06], [.19, .06], [.17, .12], [.0, .12]], 10),
        thigh: new THREE.CylinderGeometry(.088, .072, .46, 8, 1, true), knee: new THREE.SphereGeometry(.072, 8, 5), shin: new THREE.CylinderGeometry(.068, .05, .42, 8, 1, true),
        upper: new THREE.CylinderGeometry(.056, .046, .3, 7, 1, true), elbow: new THREE.SphereGeometry(.046, 7, 4), fore: new THREE.CylinderGeometry(.045, .034, .27, 7, 1, true),
        joint: new THREE.SphereGeometry(.066, 8, 6), hand: new THREE.SphereGeometry(.042, 7, 5), shoe: new THREE.SphereGeometry(1, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2),
        head: new THREE.SphereGeometry(.112, 16, 12), ear: new THREE.SphereGeometry(.026, 5, 4), neck: new THREE.CylinderGeometry(.052, .058, .12, 8, 1, true),
        hairTop: new THREE.SphereGeometry(.12, 16, 6, 0, Math.PI * 2, 0, 1.2), hairBack: new THREE.SphereGeometry(.119, 10, 8, 0, Math.PI, 0, 2.15),
        hat: new THREE.SphereGeometry(.128, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), brim: new THREE.CylinderGeometry(.152, .152, .016, 16), ring: new THREE.CylinderGeometry(.2, .2, .04, 12, 1, true)
      };
    })());
    const faceMat = (() => {
      const key = "f" + P.skin + (P.longHair ? "w" : "m"), C = makeCharacter.faces || (makeCharacter.faces = {});
      if (C[key]) return C[key];
      const sk = new THREE.Color(P.skin || 0xd9a77e), css = "#" + sk.getHexString(), dark = "#" + sk.clone().multiplyScalar(.72).getHexString();
      const t = canvasTex(256, 128, (g, w, h) => {
        g.fillStyle = css; g.fillRect(0, 0, w, h);
        const cx = 192, gr = g.createRadialGradient(cx, 70, 4, cx, 70, 40); gr.addColorStop(0, "rgba(255,210,190,.25)"); gr.addColorStop(1, "rgba(255,210,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (const s of [-1, 1]) {
          const ex = cx + s * 11;
          g.fillStyle = "#f4f1ea"; g.beginPath(); g.ellipse(ex, 57, 5.2, 3, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#2a1b12"; g.beginPath(); g.arc(ex, 57, 2.5, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#fff"; g.fillRect(ex + .6, 55.6, 1, 1);
          g.strokeStyle = "#20160f"; g.lineWidth = 1.2; g.beginPath(); g.ellipse(ex, 57, 5.4, 3.2, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
          g.strokeStyle = "#24170f"; g.lineWidth = P.longHair ? 1.4 : 2.2; g.beginPath(); g.moveTo(ex - 6 * s * -1 - (s > 0 ? 0 : 0), 50); g.quadraticCurveTo(ex, 47.5, ex + 6 * s, 50.5); g.stroke();
          g.fillStyle = "rgba(220,120,110,.18)"; g.beginPath(); g.arc(cx + s * 15, 70, 6, 0, Math.PI * 2); g.fill();
        }
        g.strokeStyle = dark; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx + 1, 58); g.quadraticCurveTo(cx + 3, 67, cx - 1, 70); g.stroke();
        g.fillStyle = dark; g.beginPath(); g.ellipse(cx, 70.5, 3.4, 1.4, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = P.longHair ? "#b0434a" : "#8a4a44"; g.lineWidth = P.longHair ? 2.2 : 1.6; g.beginPath(); g.moveTo(cx - 5.5, 78); g.quadraticCurveTo(cx, 80.5, cx + 5.5, 78); g.stroke();
      });
      return (C[key] = new THREE.MeshLambertMaterial({ map: t }));
    })();
    const shoeC = P.shoes || 0x26221f;
    const leg = (x) => {
      const hip = new THREE.Group(); hip.position.set(x, .92, 0);
      const th = new THREE.Mesh(HG.thigh, m(P.pants)); th.position.y = -.23; hip.add(th);
      const kn = new THREE.Group(); kn.position.y = -.46; hip.add(kn);
      const kc = new THREE.Mesh(HG.knee, m(P.pants)); kc.scale.set(1, .9, 1); kn.add(kc);
      const sh = new THREE.Mesh(HG.shin, m(P.pants)); sh.position.y = -.21; kn.add(sh);
      const shoe = new THREE.Mesh(HG.shoe, m(shoeC)); shoe.scale.set(.068, .085, .14); shoe.position.set(0, -.455, -.045); kn.add(shoe);
      
      hip.userData.knee = kn; return hip;
    };
    const ll = leg(-.105), lr = leg(.105);
    const torso = new THREE.Mesh(HG.torso, P.coverall ? coverallMat(P) : torsoMat(type, P)); torso.scale.set(P.slim ? .9 : 1, 1, P.slim ? .6 : .64); torso.position.y = 1.25; torso.rotation.y = Math.PI;   // (v169) texture: front at u 0, back at u .5
    const hips = new THREE.Mesh(HG.hips, m(P.skirt || P.pants)); hips.scale.set((P.slim ? .92 : 1) * (P.vest ? .93 : 1), 1, P.vest ? .64 : .7); hips.position.y = .95;
    const arm = (s) => {
      const sh = new THREE.Group(); sh.position.set(s * (P.slim ? .19 : .208), 1.465, 0);
      const up = new THREE.Mesh(HG.upper, m(P.shirt)); up.position.y = -.15; sh.add(up);
      const el = new THREE.Group(); el.position.y = -.3; el.rotation.x = .22; sh.add(el);
      el.add(new THREE.Mesh(HG.elbow, m(P.shirt)));
      const fo = new THREE.Mesh(HG.fore, m(P.suit || P.vest || P.guardCap || P.cap || P.coverall ? P.shirt : P.skin)); fo.position.y = -.135; el.add(fo);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.037, .037, .03, 10), m(P.suit ? 0xf7f7f4 : P.shirt)); cuff.position.y = -.265; el.add(cuff);
      const hd = new THREE.Mesh(HG.hand, m(P.skin)); hd.scale.set(.85, 1.35, .6); hd.position.y = -.315; el.add(hd);
      return sh;
    };
    const al = arm(-1), ar = arm(1);
    const shL = new THREE.Mesh(HG.joint, m(P.shirt)); shL.scale.set(1, .85, .9); shL.position.set(-(P.slim ? .185 : .2), 1.45, 0); const shR = shL.clone(); shR.position.x *= -1;
    const neck = new THREE.Mesh(HG.neck, m(P.skin)); neck.position.y = 1.56;
    const head = new THREE.Mesh(HG.head, faceMat); head.scale.set(1, 1.14, 1.06); head.position.y = 1.69;
    const earL = new THREE.Mesh(HG.ear, m(P.skin)); earL.scale.set(.5, 1, .8); earL.position.set(-.11, 1.685, .01); const earR = earL.clone(); earR.position.x = .11;
    const hair = new THREE.Group();
    { const top = new THREE.Mesh(HG.hairTop, m(P.hair || 0x1d1612)); top.scale.set(1.02, 1.12, 1.07); top.position.set(0, 1.705, .006);
      const back = new THREE.Mesh(HG.hairBack, m(P.hair || 0x1d1612)); back.scale.set(1.03, 1.15, 1.08); back.position.set(0, 1.692, .012); hair.add(top, back); }
    g.add(ll, lr, torso, hips, al, ar, shL, shR, neck, head, earL, earR);
    if (!P.bald) g.add(hair); else { const sk = new THREE.Mesh(HG.hairBack, m(0x2a201a)); sk.scale.set(1.03, .55, 1.08); sk.position.set(0, 1.62, .012); g.add(sk); }
    if (P.skirt) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.188, .2, .44, 18), m(P.skirt)); sk.scale.z = .74; sk.position.y = .76; g.add(sk);   // (v223) pencil skirt with a back vent line
      const vent = new THREE.Mesh(new THREE.BoxGeometry(.006, .14, .004), m(0x050607)); vent.position.set(0, .61, .15); g.add(vent); }
    if (P.longHair) {
      const back = new THREE.Mesh(makeCharacter.lhG || (makeCharacter.lhG = new THREE.SphereGeometry(.12, 14, 12, 0, Math.PI, 0, Math.PI)), m(P.hair)); back.scale.set(1.08, 1.75, 1.05); back.position.set(0, 1.6, .035); back.rotation.x = .1;   // (v223) hair falls to the shoulder blades
      const sideL = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m(P.hair)); sideL.scale.set(.032, .15, .06); sideL.position.set(-.112, 1.6, .035); sideL.rotation.z = -.08; const sideR = sideL.clone(); sideR.position.x = .112; sideR.rotation.z = .08;
      g.add(back, sideL, sideR);
    }
    if (P.guardCap) {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(.165, .13, .1, 20), m(0x1f2c44)); crown.scale.z = 1.08; crown.position.y = 1.84;
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .016, 16, 1, false, Math.PI * .5, Math.PI), m(0x0f1218)); visor.scale.set(1, 1, .8); visor.position.set(0, 1.79, -.07);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(.05, .045, .01), m(0xd9b23a)); badge.position.set(0, 1.85, -.15);
      const patch = new THREE.Mesh(new THREE.BoxGeometry(.006, .07, .06), m(0x1f2c44)); patch.position.set(-.055, -.09, 0); al.add(patch);
      const belt = new THREE.Mesh(HG.ring, m(0x111111)); belt.scale.set(1, 1, .7); belt.position.y = 1.0;
      g.add(crown, visor, badge);
    }
    if (P.vest) {
      const vest = new THREE.Mesh(HG.torso, vestMat(P.vest)); vest.scale.set((P.slim ? .9 : 1) * 1.07, 1.005, (P.slim ? .6 : .64) * 1.14); vest.position.y = 1.248; vest.rotation.y = Math.PI;
      g.add(vest);
    }
    if (P.helmet) {
      const hel = new THREE.Mesh(HG.hat, m(P.helmet)); hel.scale.set(1.02, .95, 1.1); hel.position.y = 1.735;
      const brim = new THREE.Mesh(HG.brim, m(P.helmet)); brim.scale.set(1, 1, 1.12); brim.position.set(0, 1.74, -.02);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(.035, .03, .25), m(P.helmet)); ridge.position.set(0, 1.86, 0);
      g.add(hel, brim, ridge);
    }
    if (P.cap) {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(.18, .135, .1, 20), m(0xffffff)); crown.position.y = 1.85;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .05, 20), m(0x1c2a44)); band.position.y = 1.79;
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .016, 16, 1, false, Math.PI * .5, Math.PI), m(0x111111)); visor.scale.set(1, 1, .8); visor.position.set(0, 1.77, -.07);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(.06, .04, .01), m(0xd9b23a)); badge.position.set(0, 1.8, -.143);
      const epl = new THREE.Mesh(new THREE.BoxGeometry(.12, .02, .1), m(0xd9b23a)); epl.position.set(-.19, 1.5, 0); const epr = epl.clone(); epr.position.x = .19;
      g.add(crown, band, visor, badge, epl, epr);
    }
    if (P.coverall) {   // (v169) reflective bands on sleeves and trouser legs, cargo pockets, belt line, helmet band, undershirt / gaiter
      const lime = m(0xd6ef3c), bandG = makeCharacter.bandG || (makeCharacter.bandG = { arm: new THREE.CylinderGeometry(.06, .06, .045, 10, 1, true), leg: new THREE.CylinderGeometry(.075, .075, .05, 10, 1, true), hel: new THREE.CylinderGeometry(.131, .131, .035, 16, 1, true) });
      for (const sh of [al, ar]) { const b1 = new THREE.Mesh(bandG.arm, lime); b1.position.y = -.2; sh.add(b1); }
      for (const hip of [ll, lr]) { const kn = hip.userData.knee, b2 = new THREE.Mesh(bandG.leg, lime); b2.position.y = -.2; kn.add(b2);
        const pk = new THREE.Mesh(new THREE.BoxGeometry(.018, .14, .11), m(0xd85f18)); pk.position.set(Math.sign(hip.position.x) * .078, -.27, .0); hip.add(pk); }
      if (P.helmet) { const hb = new THREE.Mesh(bandG.hel, m(0x2f8f4e)); hb.scale.set(1.02, 1, 1.1); hb.position.y = 1.752; g.add(hb); }
      const under = new THREE.Mesh(new THREE.CylinderGeometry(.06, .066, .07, 10), m(P.blueUnder ? 0x2f72c4 : 0x1b1c1e)); under.position.y = P.gaiter ? 1.57 : 1.52; if (P.gaiter) under.scale.set(1.08, 1.6, 1.08); g.add(under);
    }
    { // (v223) nose, shirt collar, belt + buckle, epaulettes, gloves/boots for the crew
      const nose = new THREE.Mesh(makeCharacter.noseG || (makeCharacter.noseG = new THREE.SphereGeometry(1, 8, 6)), m(P.skin)); nose.scale.set(.012, .02, .014); nose.position.set(0, 1.675, -.114); nose.rotation.x = .25; g.add(nose);
      if (!P.coverall) {
        const colC = P.suit ? (P.noTie ? 0xf2ece4 : 0xf7f7f4) : P.shirt;
        const col = new THREE.Mesh(makeCharacter.colG || (makeCharacter.colG = new THREE.CylinderGeometry(.066, .084, .06, 16, 1, true, Math.PI + .32, Math.PI * 2 - .64)), new THREE.MeshLambertMaterial({ color: colC, side: THREE.DoubleSide }));
        col.position.y = 1.535; col.scale.z = .95; g.add(col);
      }
      if (!P.suit && !P.skirt && !P.coverall && !P.vest) {
        const belt = new THREE.Mesh(HG.ring, m(0x17181a)); belt.scale.set(.96, .9, .72); belt.position.y = 1.0; g.add(belt);
        const bk = new THREE.Mesh(new THREE.BoxGeometry(.05, .034, .01), m(0xb9bcbf)); bk.position.set(0, 1.0, -.146); g.add(bk);
      }
      if (type === "bao-ve") for (const s of [-1, 1]) { const ep = new THREE.Mesh(new THREE.BoxGeometry(.11, .014, .065), m(0x1f2c44)); ep.position.set(s * .17, 1.515, 0); ep.rotation.z = s * -.32; g.add(ep);
        const st = new THREE.Mesh(new THREE.BoxGeometry(.02, .016, .067), m(0xd9b23a)); st.position.set(s * .215, 1.5, 0); st.rotation.z = s * -.32; g.add(st); }
    }
    if (P.ponytail) { const pt = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), m(P.hair)); pt.scale.set(1, 1.9, 1); pt.position.set(0, 1.6, .14); g.add(pt); }
    Object.assign(parts, { lArm: al, rArm: ar, lLeg: ll, rLeg: lr, body: torso, lKnee: ll.userData.knee, rKnee: lr.userData.knee });
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { group: g, parts, phase: 0 };
}
function animateChar(c, speed, dt) {
  if (c.walker) return c.walker(speed, dt);   // (v248) skinned glb people
  const p = c.parts, moving = speed > .1;
  c.phase += dt * (moving ? 2.2 + speed * 1.1 : 0);
  const s = moving ? Math.sin(c.phase) : 0, amp = Math.min(.9, .35 + speed * .09);
  const target = (o, v) => { o.rotation.x += (v - o.rotation.x) * Math.min(1, dt * 12); };
  if (p.bird) {
    target(p.lLeg, s * .6); target(p.rLeg, -s * .6);
    p.lArm.rotation.z = moving ? .3 + Math.abs(s) * .5 : .15; p.rArm.rotation.z = -p.lArm.rotation.z;
    c.group.children.forEach(ch => {});
    c.group.rotation.z = moving ? Math.sin(c.phase) * .08 : 0;
  } else if (c.bike) {   // seated on a motorbike: legs and arms forward, wheels turn with speed
    target(p.lLeg, 1.25); target(p.rLeg, 1.25); target(p.lArm, 1.1); target(p.rArm, 1.1); if (p.lKnee) { target(p.lKnee, -1.45); target(p.rKnee, -1.45); }   // (v138) thighs level on the seat, feet on the floorboard, hands on the bars
    for (const w of c.bike.wheels) w.rotation.x -= speed * dt / .3;
    c.group.position.y = 0; return;
  } else {
    target(p.lLeg, s * amp); target(p.rLeg, -s * amp);
    if (c.push) { target(p.lArm, .6); target(p.rArm, .72); p.lArm.rotation.z = .55; p.rArm.rotation.z = .25; c._pz = true; }   // (v239) walking a motorbike: both hands forward on the handlebar
    else { target(p.lArm, -s * amp * .8); target(p.rArm, s * amp * .8); if (c._pz) { c._pz = false; p.lArm.rotation.z = 0; p.rArm.rotation.z = 0; } }
    if (p.lKnee) { target(p.lKnee, -Math.max(0, Math.cos(c.phase + .6)) * amp * (moving ? 1.1 : 0)); target(p.rKnee, -Math.max(0, -Math.cos(c.phase + .6)) * amp * (moving ? 1.1 : 0)); }
  }
  c.group.position.y = moving ? Math.abs(Math.cos(c.phase)) * .05 * Math.min(1, speed / 3) : 0;
}

/* ---------- walkable grid + A* ---------- */
const GX0 = -430, GZ0 = -990, GW = 780, GH = 1450;   // 1 m cells over the whole site
const grid = new Uint8Array(GW * GH);
function fillPoly(poly, val) { // scanline fill a polygon into the grid
  let zmin = Infinity, zmax = -Infinity; for (const p of poly) { zmin = Math.min(zmin, p[1]); zmax = Math.max(zmax, p[1]); }
  const j0 = Math.max(0, Math.floor(zmin - GZ0)), j1 = Math.min(GH - 1, Math.ceil(zmax - GZ0));
  for (let j = j0; j <= j1; j++) {
    const z = GZ0 + j + .5, xs = [];
    for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [xa, za] = poly[a], [xb, zb] = poly[b]; if ((za > z) !== (zb > z)) xs.push(xa + (z - za) / (zb - za) * (xb - xa)); }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil(xs[k] - GX0 - .5)), i1 = Math.min(GW - 1, Math.floor(xs[k + 1] - GX0 - .5)); for (let i = i0; i <= i1; i++) grid[j * GW + i] = val; }
  }
}
function buildGrid() {
  const mark = (x0, x1, z0, z1) => {
    const i0 = Math.max(0, Math.floor(x0 - GX0)), i1 = Math.min(GW - 1, Math.floor(x1 - GX0)), j0 = Math.max(0, Math.floor(z0 - GZ0)), j1 = Math.min(GH - 1, Math.floor(z1 - GZ0));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) grid[j * GW + i] = 1;
  };
  grid.fill(1); fillPoly(SITE.land, 0);
  for (const p of WORLD.ponds) fillPoly(p, 1);
  const r = .45;
  for (const b of WORLD.boxes) {
    if (b.roof || b.y0 > 2.2 || b.walk) continue;
    if (b.rot === undefined) { mark(b.x0 - r, b.x1 + r, b.z0 - r, b.z1 + r); continue; }
    const c = Math.cos(b.rot), s = Math.sin(b.rot), hw = b.w / 2 + r, hd = b.d / 2 + r;
    for (let z = Math.floor(b.z0 - r); z <= b.z1 + r; z++) for (let x = Math.floor(b.x0 - r); x <= b.x1 + r; x++) {
      const dx = x + .5 - b.cx, dz = z + .5 - b.cz, lx = dx * c + dz * s, lz = -dx * s + dz * c;
      if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) { const i = x - GX0, j = z - GZ0; if (i >= 0 && j >= 0 && i < GW && j < GH) grid[j * GW + i] = 1; }
    }
  }
  for (const p of WORLD.piles) { const rx = p.r * p.sx * .85, rz = p.r * .85; for (let z = Math.floor(p.z - rz); z <= p.z + rz; z++) for (let x = Math.floor(p.x - rx); x <= p.x + rx; x++) { const u = (x + .5 - p.x) / rx, v = (z + .5 - p.z) / rz; if (u * u + v * v <= 1) { const i = x - GX0, j = z - GZ0; if (i >= 0 && j >= 0 && i < GW && j < GH) grid[j * GW + i] = 1; } } }
  for (const [x, z] of WORLD.trees) if (Math.hypot(x + 23.7, z - 39.05) > 2) mark(x - .6, x + .6, z - .6, z + .6);
  for (let i = 0; i < GW; i++) { grid[i] = 1; grid[(GH - 1) * GW + i] = 1; }
  for (let j = 0; j < GH; j++) { grid[j * GW] = 1; grid[j * GW + GW - 1] = 1; }
}
const cellOf = (x, z) => [Math.floor(x - GX0), Math.floor(z - GZ0)];
const free = (x, z) => { const [i, j] = cellOf(x, z); return i >= 0 && j >= 0 && i < GW && j < GH && !grid[j * GW + i]; };
function nearestFree(x, z) {
  if (free(x, z)) return [x, z];
  for (let r = 1; r < 30; r++) for (let a = 0; a < 16 * r; a++) {
    const t = a / (16 * r) * Math.PI * 2, px = x + Math.cos(t) * r, pz = z + Math.sin(t) * r;
    if (free(px, pz)) return [px, pz];
  }
  return null;
}
function lineFree(ax, az, bx, bz) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / .4);
  for (let k = 1; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (!free(x, z) || !free(x + .3, z) || !free(x - .3, z) || !free(x, z + .3) || !free(x, z - .3)) return false; }
  return true;
}
function findPath(ax, az, bx, bz) {
  const s = nearestFree(ax, az), e = nearestFree(bx, bz); if (!s || !e) return null;
  if (lineFree(s[0], s[1], e[0], e[1])) return [e];
  const [si, sj] = cellOf(...s), [ei, ej] = cellOf(...e), N = GW * GH, start = sj * GW + si, goal = ej * GW + ei;
  if (!findPath.gS) { findPath.gS = new Float32Array(N); findPath.par = new Int32Array(N); findPath.st = new Uint32Array(N); findPath.gen = 0; }
  const gen = (findPath.gen += 2), G = findPath.gS, par = findPath.par, st = findPath.st;
  const gS = { get: k => st[k] >= gen ? G[k] : Infinity };
  const closed = { has: k => st[k] === gen + 1 };
  const heap = [], push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
  const h = (k) => { const dx = Math.abs(k % GW - ei), dz = Math.abs(((k / GW) | 0) - ej); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
  G[start] = 0; st[start] = gen; par[start] = -1; push(start, h(start));
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false, it = 0;
  while (heap.length && it++ < 2500000) {
    const k = pop(); if (closed.has(k)) continue; st[k] = gen + 1;
    if (k === goal) { found = true; break; }
    const ci = k % GW, cj = (k / GW) | 0;
    for (const [di, dj, c] of D) {
      const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
      const nk = nj * GW + ni; if (grid[nk] || closed.has(nk)) continue;
      if (di && dj && (grid[cj * GW + ni] || grid[nj * GW + ci])) continue;
      const ng = G[k] + c; if (ng < gS.get(nk)) { G[nk] = ng; st[nk] = gen; par[nk] = k; push(nk, ng + h(nk)); }
    }
  }
  if (!found) return null;
  const pts = []; for (let k = goal; k !== -1; k = par[k]) pts.push([k % GW + GX0 + .5, ((k / GW) | 0) + GZ0 + .5]);
  pts.reverse(); pts[pts.length - 1] = e;
  // string-pull
  const out = []; let cur = s, i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !lineFree(cur[0], cur[1], pts[j][0], pts[j][1])) j--;
    out.push(pts[j]); cur = pts[j]; i = j;
  }
  if (!out.length) out.push(e);
  return out;
}

/* ---------- player, NPCs, camera ---------- */
const player = { x: 0, z: -10, heading: 0, char: null, path: null, speed: 0, run: false, name: "" };
const CAM_DIST = 15, CAM_PITCH = .55;
let camYaw = Math.PI, camPitch = CAM_PITCH, camDist = CAM_DIST, lastDrag = 0, mode = "intro";
let panX = 0, panZ = 0, camH = 0, spaceDown = false, camHeld = false;
/* (v116) smooth camera input: mouse / touch only add to these pending amounts; updateCamera() feeds them in a little each frame
   (exponential ease), and a flick keeps turning / sliding for a moment after the finger or button is released (inertia). */
const camPend = { yaw: 0, pitch: 0, zoom: 0, px: 0, pz: 0, py: 0 }, camSpin = { yaw: 0, pitch: 0, px: 0, pz: 0, py: 0 };
/* (v247, ledat) camH = height of the looked-at point above the ground, so the view can be moved up and down; once it is raised the camera may also look upwards */
const CAM_HMAX = 300, camPitchMin = () => Math.min(.04, -Math.min(.6, Math.asin(Math.min(1, camH * .8 / camDist))) + .04);
const CUR = { grab: "grab", grabbing: "grabbing" };
const camMaxD = () => mode === "free" ? 700 : 120;
function camMove(mx, mz) { if (mode === "free") { player.x += mx; player.z += mz; } else { panX += mx; panZ += mz; const d = Math.hypot(panX, panZ); if (d > 400) { panX *= 400 / d; panZ *= 400 / d; } } }
/* up / down: raise or lower the looked-at point; once it is on the ground, going further down lowers the camera itself. Returns false at a limit */
function camLift(d) {
  const h = camH + d; camH = clamp(h, 0, CAM_HMAX); const rest = h - camH; if (!rest) return true; if (rest > 0) return false;
  const lo = .04, p = Math.asin(clamp(Math.sin(camPitch) + rest / camDist, Math.sin(lo), 1)); if (camPitch <= lo) return false; camPitch = Math.min(camPitch, p); return camPitch > lo + 1e-4;
}
function applyCamInput(dt, held) {
  if (!held) { const f = Math.exp(-dt * 4.5); for (const k of ["yaw", "pitch", "px", "pz", "py"]) { camPend[k] += camSpin[k] * dt; camSpin[k] *= f; if (Math.abs(camSpin[k]) < 1e-3) camSpin[k] = 0; } }
  const k = 1 - Math.exp(-dt * 16), kp = 1 - Math.exp(-dt * 22);
  let d = camPend.yaw * k; camYaw += d; camPend.yaw -= d;
  d = camPend.pitch * k; const p = clamp(camPitch + d, camPitchMin(), mode === "free" ? 1.5 : 1.4); if (p !== camPitch + d) { camPend.pitch = 0; camSpin.pitch = 0; } else camPend.pitch -= d; camPitch = p;
  d = camPend.zoom * k; const nd = clamp(camDist * Math.exp(d), 3, camMaxD()); if (Math.abs(nd - camDist * Math.exp(d)) > 1e-6) camPend.zoom = 0; else camPend.zoom -= d; camDist = nd;
  const mx = camPend.px * kp, mz = camPend.pz * kp; if (mx || mz) { camMove(mx, mz); camPend.px -= mx; camPend.pz -= mz; if (mode === "free") { freeTarget = null; targetRing.visible = false; } }
  d = camPend.py * kp; if (d) { if (camLift(d)) camPend.py -= d; else camPend.py = camSpin.py = 0; }
  if (Math.abs(camPend.yaw) + Math.abs(camPend.pitch) + Math.abs(camPend.zoom) > 1e-4 || Math.abs(camPend.px) + Math.abs(camPend.pz) + Math.abs(camPend.py) > .01) lastDrag = performance.now();
}
function camStop() { for (const k in camPend) camPend[k] = 0; for (const k in camSpin) camSpin[k] = 0; }   /* Space + chuột trái: bàn tay kéo dời vị trí xem */
const keys = new Set(); const joy = { x: 0, y: 0 };
let targetRing;

/* (v234, ledat) everyone riding a motorbike wears a helmet: riders without a hard hat get a half-face motorbike helmet with a short peak */
const RIDE_HELMET_G = {};
function rideHelmet(c, col = 0xf2f2ee) {
  const G = RIDE_HELMET_G; if (!G.shell) { G.shell = new THREE.SphereGeometry(.142, 18, 10, 0, Math.PI * 2, 0, 1.75); G.peak = new THREE.CylinderGeometry(.15, .15, .012, 18, 1, false, -.95, 1.9);
    G.strap = new THREE.TorusGeometry(.105, .007, 4, 16, Math.PI * .9); G.vent = new THREE.BoxGeometry(.018, .012, .16); }
  const h = new THREE.Group(); h.name = "rideHelmet"; const lam = v => new THREE.MeshLambertMaterial({ color: v });
  const shell = new THREE.Mesh(G.shell, new THREE.MeshPhongMaterial({ color: col, shininess: 80, specular: 0x666666 })); shell.scale.set(1, 1.02, 1.1); shell.castShadow = true; h.add(shell);
  const peak = new THREE.Mesh(G.peak, lam(0x1c1d20)); peak.position.set(0, -.005, -.015); peak.scale.set(1, 1, 1.12); peak.rotation.y = Math.PI; peak.rotation.x = -.12; h.add(peak);   // short peak over the eyes
  for (const x of [-.035, .035]) { const v = new THREE.Mesh(G.vent, lam(0x2a2b2e)); v.position.set(x, .142, 0); h.add(v); }
  const st = new THREE.Mesh(G.strap, lam(0x151515)); st.rotation.y = Math.PI / 2; st.rotation.z = Math.PI * 1.05; st.position.set(0, -.02, .01); h.add(st);   // chin strap
  h.position.set(0, 1.705, .005); c.group.add(h); return h;
}
function addBike(c) { // a scooter under the character (forward = -z)
  const g = SCOOTER.make(SCOOTER.tone(Math.floor(Math.random() * 99)), null, { ridden: true });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  c.group.add(g); c.bike = { g, wheels: g.userData.wheels };
  for (const o of c.group.children) if (o !== g) { o.position.y -= .03; o.position.z += .12; }   // sit the rider on the seat
}
function spawnPlayer(type, name) {
  if (player.char) scene.remove(player.char.group);
  player.char = makeCharacter(type); player.name = name; scene.add(player.char.group);
  if (type === "hai-au") player.char.group.scale.setScalar(1.05);
  $("nameTag").textContent = name;
}
const npcs = []; let guard = null, lastGreet = -99; let officeBike = null;
function spawnNPCs() {
  const R = rng(21);
  const clusters = { kho: [[-12, -40], [-12, -120], [-20, -232]], dac: [[-60, -330], [-150, -350], [-110, -430]], kh: [[60, -640], [120, -600], [150, -680]],
    wharf: [[-150, -942], [-60, -906], [40, -907], [120, -905]] };   // off the truck lanes on the deck (z -918..-925 east, -928..-936 west)
  [["kho", "cong-nhan"], ["kho", "can-bo"], ["dac", "cong-nhan"], ["dac", "cong-nhan"], ["kh", "can-bo"], ["wharf", "cn-cang"], ["wharf", "can-bo"], ["wharf", "cn-cang-2"], ["wharf", "cn-cang-3"]].forEach(([k, type], i) => {
    const c = makeCharacter(type); scene.add(c.group);
    const spots = clusters[k], s = nearestFree(...spots[i % spots.length]) || spots[0];
    npcs.push({ c, x: s[0], z: s[1], path: null, wait: R() * 4, heading: 0, spots, speed: 1.5, jitter: 14 });
  });
  // (v250, ledat) ledat's male and female models (walkers.js) stand and talk to each other, both turned a little towards the road;
  // (v254, ledat) in front of the biểu trưng under the LED screen (before: OFF(-14.62 / -15.72, 12.35))
  { const pm = OFF(11.9, 25.3), pf = OFF(10.8, 25.3), rd = OFF(11.35, 0), hd = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]);
    [["walk_nam", 1.74, pm, pf, 0], ["walk_nu", 1.63, pf, pm, 1]].forEach(([file, h, p, q, role]) => {
      const to = hd(p, q), road = hd(p, rd), turn = Math.atan2(Math.sin(road - to), Math.cos(road - to)) > 0 ? .3 : -.3;
      const c = makeWalker(file, h, { talk: { role, look: turn * 180 / Math.PI } }); scene.add(c.group);
      npcs.push({ c, x: p[0], z: p[1], heading: to + turn, rest: to + turn, still: true, talk: true, r: 0, line: () => "" }); }); }
  // (v77) a few staff walk from the forecourt along the lane on the left side of the building to the back yard and pickleball courts, and back
  const laneRoute = [OFF(16.5, 50), OFF(16.5, 66), OFF(16, 114), OFF(4.6, 128), OFF(16, 114), OFF(16.5, 66)];   // (v248) the back yard only, no longer through the forecourt
  ["nv-nam", "nv-nu"].forEach((type, k) => {
    const c = makeCharacter(type); scene.add(c.group);
    const ri = [1, 4][k], s = laneRoute[ri];
    npcs.push({ c, x: s[0], z: s[1], path: null, wait: 1 + k * 4, heading: 0, route: laneRoute, ri, speed: 1.25 });
  });
  // (v77) now and then someone rides a motorbike in through the office gate, down the lane, into the motorbike shed, and later back out
  { const mg = new THREE.Group(), M = (c) => new THREE.MeshLambertMaterial({ color: c }), bx = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = true; mg.add(m); return m; };
    mg.add(SCOOTER.make(0xb81f2a, "lead", { ridden: true }));
    const rider = makeCharacter("nv-nam"); rideHelmet(rider, 0x1f3f7a); const sc0 = mg.children[0]; rider.bike = { g: sc0, wheels: sc0.userData.wheels || [] }; for (const o of rider.group.children) { o.position.y -= .03; o.position.z += .12; } mg.add(rider.group); mg.userData.dyn = true; scene.add(mg);   // (v138) seated rider (was standing through the scooter)
    const inR = [OFF(6.8, -1), OFF(6.9, 3.5), OFF(9.6, 7.6), OFF(13.8, 9.4), OFF(17, 13), OFF(17.1, 40), OFF(16.8, 56), OFF(15.2, 64), OFF(12, 71.6), OFF(4, 75.4), OFF(-21.6, 75.6), OFF(-23.1, 81), OFF(-24.1, 88.5), OFF(-26.6, 93.6), OFF(-28.1, 97.5)];   /* (v202) dời 6.6 m */   /* (v200) nhà xe máy pin mặt trời dời ra cuối dãy gara */   // (v136) phần đường bên phải, tránh bồn cây   // (v83) vào nhà xe máy từ phía trước (sân sau văn phòng), qua cửa rào
    const outR = [OFF(-28.1, 97.5), OFF(-26.6, 93), OFF(-24.1, 87.5), OFF(-22.1, 80.5), OFF(-19.6, 77.8), OFF(4, 78), OFF(13, 75.2), OFF(16.8, 68.4), OFF(19, 60), OFF(20.6, 50), OFF(20.6, 16), OFF(18.2, 7.6), OFF(14.6, 6.6), OFF(10, 6.2), OFF(7.4, 3.6), OFF(7, -1)];   // (v136) xe máy ra vào bằng lối riêng sát phòng bảo vệ
    // (v155, ledat) the rider no longer pops out of sight at the gate: he comes along Nguyễn Trọng Kỷ from its far end in the right-hand lane
    // (near the kerb), turns in through the motorbike lane, and on the way out turns left across to the far lane and rides off down NTK
    { const ntk = SITE.ntk.slice(0, -1), Ug = SITE.officeU, Ng = SITE.officeN, Gg = SITE.officeGate, aOf = p => (p[0] - Gg[0]) * Ug[0] + (p[1] - Gg[1]) * Ug[1], iOf = p => (p[0] - Gg[0]) * Ng[0] + (p[1] - Gg[1]) * Ng[1];
      let ic = -8, best = 1e9; for (let i = 0; i < ntk.length - 1; i++) for (let t = 0; t <= 1; t += .02) { const a = ntk[i], b = ntk[i + 1], q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = Math.abs(aOf(q)); if (e < best) { best = e; ic = iOf(q); } }
      const inL = offsetLine(ntk, 4.0).filter(p => aOf(p) < -30), outL = offsetLine(ntk.slice().reverse(), 4.0).filter(p => aOf(p) < -30);
      inR.unshift(...inL, OFF(-14, ic + 4.0), OFF(1, ic + 4.0)); outR.push(OFF(7.6, ic - 1.5), OFF(-2, ic - 4.0), OFF(-20, ic - 4.0), ...outL); }   // (v168) crosses straight out of the bike lane, clear of the new island in front of the office
    const SP = { 1: smoothPath(inR, 3.5), [-1]: smoothPath(outR, 3.5) };
    /* (v199) gap acceptance where the rider leaves through the gate and crosses Nguyễn Trọng Kỷ: wait just inside the gate until no office
       car is turning in / out and the road is clear near the gate (no head-on standoff with a car mid-turn) */
    let sX = -1; { const iOf = p => (p[0] - SITE.officeGate[0]) * SITE.officeN[0] + (p[1] - SITE.officeGate[1]) * SITE.officeN[1]; for (let s = 0; s < SP[-1].total; s += .5) if (iOf(SP[-1].at(s)) < .5) { sX = s - 1.5; break; } }
    const gateBusy = () => { const gx = OFF(8, -6); return (window.OFFICE_CARS || []).some(c => c.V && ((c.V.st === "in" && c.V.s > 20 && c.pin.total - c.V.s > 50) || (c.V.st === "out" && c.V.s > c.pout.total - 140)))
      || vehicles.some(o => o !== bveh && !o.hidden && !o.parked && Math.hypot(o.x - gx[0], o.z - gx[1]) < 30); };
    const bveh = { x: 0, z: 0, heading: 0, hl: 1.0, hw: .45, v: 0, hidden: true }; vehicles.push(bveh);   // (v114) leans through smooth curves instead of turning on the spot at each waypoint
    const bike = { route: inR, k: 1, x: inR[0][0], z: inR[0][1], h: 0, wait: 1, dir: 1, s: 0, v: 0, lean: 0 };
    const place = () => { mg.position.set(bike.x, 0, -bike.z); mg.rotation.y = -bike.h; };
    mg.visible = false; place();
    anim.push((t, dt) => {
      if (bike.wait > 0) { bike.wait -= dt; window.BIKE_YARD = false; bveh.hidden = bike.dir > 0 || !mg.visible; return; }
      const P = SP[bike.dir];
      if (Math.hypot(player.x - bike.x, player.z - bike.z) < 3.5) { bike.v = 0; return; }   // gives way to people
      const left = P.total - bike.s, onRoad = bike.dir > 0 ? left > 46 : bike.s > 26;
      let want = Math.min(onRoad ? 9 : 4.2, P.bendSpeed(bike.s, 12, onRoad ? 9 : 4.2) * .8 + .4, 1 + left * .5, 1.5 + bike.s * .4);
      bveh.x = bike.x; bveh.z = bike.z; bveh.heading = bike.h; bveh.v = bike.v; want = sweepYield(bveh, want);
      // (v155) the back yard is shared with the two office cars turning into / out of their bays: only one of them in it at a time
      { const yOf = q => { const a = (q[0] - SITE.officeGate[0]) * SITE.officeU[0] + (q[1] - SITE.officeGate[1]) * SITE.officeU[1], i = (q[0] - SITE.officeGate[0]) * SITE.officeN[0] + (q[1] - SITE.officeGate[1]) * SITE.officeN[1]; return a < 10 && i > 69; };
        const inY = yOf([bike.x, bike.z]); window.BIKE_YARD = inY && mg.visible;
        if (!inY && yOf(P.at(Math.min(P.total, bike.s + 6))) && (window.OFFICE_CARS || []).some(c => c.V && (c.V.st === "back" || (c.V.st === "in" && c.pin.total - c.V.s < 49) || (c.V.st === "out" && c.V.s < 47)))) want = 0; }
      if (bike.dir < 0 && sX > 0 && bike.s < sX + .3 && bike.s > sX - 25 && gateBusy()) want = Math.min(want, Math.max(0, (sX - bike.s) * .8));
      if (bike.dir > 0 && bike.s < 50 && vehicles.some(o => o !== bveh && !o.hidden && Math.hypot(o.x - bike.x, o.z - bike.z) < 16)) want = 0;   // appears only where the road is clear
      bike.v += clamp(want - bike.v, -4 * dt, 1.5 * dt); bike.s += bike.v * dt;
      if (bike.s >= P.total) {   // parked in the shed (in) or left through the gate (out): wait, then the other way
        bike.dir = -bike.dir; bike.route = bike.dir > 0 ? inR : outR; bike.s = 0; bike.v = 0; bike.wait = bike.dir > 0 ? 25 + Math.random() * 20 : 18 + Math.random() * 15; if (bike.dir > 0) mg.visible = false; return; }
      { const vis = bike.dir > 0 ? bike.s > 45 : bike.s < P.total - 45; mg.visible = vis; bveh.hidden = !vis; }
      const q = P.pose(bike.s, 1.2), h0 = bike.h; bike.x = q.x; bike.z = q.z; bike.h = q.h;
      let dh = bike.h - h0; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); bike.lean += (clamp(-dh / Math.max(dt, 1e-3) * bike.v * .06, -.3, .3) - bike.lean) * Math.min(1, dt * 4);
      place(); mg.rotation.z = bike.lean; animateChar(rider, bike.v, dt);
    });
    officeBike = bike; bike.SP = SP; }
  // (v83) văn phòng container trên cầu tàu: workers and engineers standing at the table, talking things over
  [["can-bo", -24.6, -899.4, Math.PI], ["cn-cang", -22.9, -899.6, Math.PI], ["can-bo-nu", -23.7, -901.6, 0], ["cn-cang-2", -25.6, -900.8, Math.PI / 2], ["can-bo", -21.6, -901, -Math.PI / 2]].forEach(([type, x, z, h]) => {
    const c = makeCharacter(type); scene.add(c.group); const hh = Math.atan2(-23.6 - x, -900.4 - z); npcs.push({ c, x, z, heading: hh, rest: hh, still: true, talk: true, r: 0, line: () => "" });
  });
  // security guard at the office gate: stands still, turns to greet people nearby
  const gc = makeCharacter("bao-ve"); scene.add(gc.group);
  const gp = OFF(6.4, 6.2), toRoad = Math.atan2(-SITE.officeN[0], -SITE.officeN[1]);
  guard = { c: gc, x: gp[0], z: gp[1], heading: toRoad, rest: toRoad, still: true, r: 6, line: () => isStaff() ? `Bảo vệ: Chào ${player.name}, chúc một ngày làm việc tốt!` : `Bảo vệ: Xin chào ${player.name}! Mời quý khách đi qua cổng bảo vệ vào văn phòng, lễ tân ở sảnh tầng 1.` };
  npcs.push(guard);
  // security team at the port gate
  const portLine = () => isStaff() ? `Bảo vệ cổng cảng: Chào ${player.name}, anh/chị nhớ đeo thẻ và đội mũ bảo hộ khi vào khu khai thác nhé.` : `Bảo vệ cổng cảng: Xin chào ${player.name}! Quý khách vui lòng đội mũ bảo hộ và đi theo vạch dành cho người đi bộ.`;
  [[-8, 6.5, 0], [7.5, 6, 0], [-11.5, -1.5, Math.PI / 2], [8, -7, Math.PI], [-11.6, -9.6, Math.PI / 2], [0, 2.3, 0]].forEach(([x, z, h]) => {
    const c = makeCharacter("bao-ve"); scene.add(c.group);
    npcs.push({ c, x, z, heading: h, rest: h, still: true, r: 7, line: portLine });
  });
  anim.push((t, dt) => {
    for (const n of npcs) {
      if (n.still) {
        const d = Math.hypot(player.x - n.x, player.z - n.z);
        n.heading = turnTo(n.heading, d < 14 && mode === "play" && !n.talk ? Math.atan2(player.x - n.x, player.z - n.z) : n.rest, dt * 3);
        if (d < n.r && mode === "play" && !n.greeted && t - lastGreet > 8) { n.greeted = true; lastGreet = t; say(n.line(), 5500); sfx.ding(); }
        if (d > 20) n.greeted = false;
        n.c.group.position.x = n.x; n.c.group.position.z = -n.z; n.c.group.rotation.y = -n.heading;
        animateChar(n.c, 0, dt); continue;
      }
      if (!n.path) { n.wait -= dt; if (n.wait <= 0) { const d = n.route ? n.route[n.ri = (n.ri + 1) % n.route.length] : n.spots[Math.floor(Math.random() * n.spots.length)], j = n.route ? 1 : (n.jitter || 10); n.path = findPath(n.x, n.z, d[0] + (Math.random() - .5) * j, d[1] + (Math.random() - .5) * (j * .6)); n.wait = n.rest2 ? n.rest2 + Math.random() * 3 : n.route ? (n.ri === 0 || n.ri === 3 ? 6 + Math.random() * 8 : .2) : 3 + Math.random() * 6; } }
      let sp = 0;
      if (n.path && n.path.length) {
        const [tx, tz] = n.path[0], dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
        if (d < .3) n.path.shift(); else { const st = Math.min(d, n.speed * dt), nx = n.x + dx / d * st, nz = n.z + dz / d * st; n.heading = turnTo(n.heading, Math.atan2(dx, dz), dt * 6); if (!vehicleHit(nx, nz, 1.2) || (vehicleHit(n.x, n.z, 1.2) && (!vehicleHit(nx, nz, .5) || npcClear(nx, nz) > npcClear(n.x, n.z)))) { n.x = nx; n.z = nz; sp = n.speed; n.blk = 0; } else if ((n.blk = (n.blk || 0) + dt) > 1.5) { n.blk = 0; n.path = [npcEscape(n, dx / d, dz / d)]; n.wait = 2 + Math.random() * 3; } }   /* a vehicle waits in front: step back off its lane and let it pass, then pick a new walk */
        if (!n.path.length) n.path = null;
      }
      n.c.group.position.x = n.x; n.c.group.position.z = -n.z; n.c.group.rotation.y = -n.heading;
      animateChar(n.c, sp, dt);
    }
  });
}
/* ---------- group: companions follow the leader's trail ---------- */
const followers = []; let trail = [];
function spawnFollowers(list) {
  followers.forEach(f => { scene.remove(f.c.group); f.tag.remove(); }); followers.length = 0;
  list.forEach(g => {
    const c = makeCharacter(g.id); scene.add(c.group);
    const tag = document.createElement("div"); tag.className = "tag3d"; tag.innerHTML = '<div class="name-tag f"></div>'; tag.firstChild.textContent = g.name; $("tags").appendChild(tag);
    followers.push({ c, tag, id: g.id, name: g.name, x: 0, z: 0, heading: 0 });
  });
  $("btnSwap").hidden = !followers.length;
}
function regroup(h = player.heading) { // line the group up behind the leader (h = formation direction), e.g. after a teleport or getting out of the car
  const bx = -Math.sin(h), bz = -Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h);
  followers.forEach((f, i) => {
    const row = 1 + Math.floor(i / 2), side = i % 2 ? 1 : -1;
    const x = player.x + bx * 1.6 * row + rx * side * .8, z = player.z + bz * 1.6 * row + rz * side * .8;
    const s = free(x, z) ? [x, z] : (nearestFree(x, z) || [player.x, player.z]);
    f.x = s[0]; f.z = s[1]; f.heading = player.heading; f.c.group.visible = true;
  });
  trail = [[player.x, player.z]];
}
function trailPoint(dist) { // point `dist` metres back along the leader's trail
  let px = player.x, pz = player.z, left = dist;
  for (let i = trail.length - 1; i >= 0; i--) {
    const [qx, qz] = trail[i], d = Math.hypot(qx - px, qz - pz);
    if (d >= left) { const t = left / d; return [px + (qx - px) * t, pz + (qz - pz) * t, true]; }
    left -= d; px = qx; pz = qz;
  }
  return [px, pz, false];
}
function updateFollowers(dt) {
  if (!followers.length || mode === "ride") return;
  const GAP = tourMode === "bike" ? 3 : 1.7, last = trail[trail.length - 1];
  if (!last || Math.hypot(player.x - last[0], player.z - last[1]) > .4) { trail.push([player.x, player.z]); if (trail.length > 300) trail.shift(); }
  followers.forEach((f, i) => {
    const row = 1 + Math.floor(i / 2), side = i % 2 ? 1 : -1;
    let [tx, tz, ok] = trailPoint(GAP * row);
    if (!ok) { // trail too short (just regrouped): hold position unless the leader has moved away
      const ld = Math.hypot(player.x - f.x, player.z - f.z);
      if (ld < GAP * row + 1.5) { tx = f.x; tz = f.z; } else { const k = (ld - GAP * row) / ld; tx = f.x + (player.x - f.x) * k; tz = f.z + (player.z - f.z) * k; }
    }
    const pr = trailPoint(GAP * row - .5), hx = pr[0] - tx, hz = pr[1] - tz, hl = Math.hypot(hx, hz);
    if (ok && hl > .01) { const ox = hz / hl * side * .7, oz = -hx / hl * side * .7; if (free(tx + ox, tz + oz)) { tx += ox; tz += oz; } }
    const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz);
    let sp = 0;
    if (d > .25 && mode === "play") {
      sp = Math.min(d * 3, Math.max(player.speed, 2) * 1.25, tourMode === "bike" ? 17 : 12);
      const st = Math.min(d, sp * dt), nx = f.x + dx / d * st, nz = f.z + dz / d * st;
      const okf = (x, z) => free(x, z) && !vehicleHit(x, z, .4);
      if (okf(nx, nz) || (d > 6 && !vehicleHit(nx, nz, .4))) { f.x = nx; f.z = nz; } else if (okf(nx, f.z)) f.x = nx; else if (okf(f.x, nz)) f.z = nz;
      if (d > 25) { f.x = tx; f.z = tz; }
      f.heading = turnTo(f.heading, Math.atan2(dx, dz), dt * 8);
    } else if (mode === "play" && player.speed < .1) {
      const lx = player.x - f.x, lz = player.z - f.z;
      if (Math.hypot(lx, lz) < 6) f.heading = turnTo(f.heading, Math.atan2(lx, lz), dt * 2);
    }
    // keep a little personal space from the leader and the others
    for (const o of [player].concat(followers)) {
      if (o === f) continue; const ex = f.x - o.x, ez = f.z - o.z, e = Math.hypot(ex, ez);
      if (e > .01 && e < .85) { const push = (.85 - e) * Math.min(1, dt * 8), nx = f.x + ex / e * push, nz = f.z + ez / e * push; if (free(nx, nz)) { f.x = nx; f.z = nz; } }
    }
    f.c.group.position.x = f.x; f.c.group.position.z = -f.z; f.c.group.rotation.y = -f.heading;
    animateChar(f.c, sp, dt);
  });
}
function swapLeader() {
  if (!followers.length || mode !== "play") return;
  const f = followers.shift(), old = { c: player.char, tag: f.tag, id: chosen, name: player.name, x: player.x, z: player.z, heading: player.heading };
  old.tag.firstChild.textContent = old.name;
  player.char = f.c; player.name = f.name; chosen = f.id; player.x = f.x; player.z = f.z; player.heading = f.heading;
  player.path = null; player.queue = []; targetRing.visible = false;
  followers.push(old); $("nameTag").textContent = player.name;
  trail = [[old.x, old.z], [player.x, player.z]];
  say(`Đang điều khiển: ${player.name} (${chDef(chosen).label})`, 2500);
}
function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * Math.min(1, k); }

function updatePlayer(dt) {
  // input direction (relative to camera)
  let ix = 0, iz = 0;
  if (keys.has("w") || keys.has("arrowup")) iz += 1;
  if (keys.has("s") || keys.has("arrowdown")) iz -= 1;
  if (keys.has("a") || keys.has("arrowleft")) ix -= 1;
  if (keys.has("d") || keys.has("arrowright")) ix += 1;
  ix += joy.x; iz += joy.y;
  const mag = Math.min(1, Math.hypot(ix, iz));
  let vx = 0, vz = 0, speed = 0;
  if (mag > .08) {
    player.path = null; targetRing.visible = false; player.queue = [];
    // camera forward on the site plane (site z = north)
    const fx = Math.sin(camYaw), fz = Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const dx = fx * iz + rx * ix, dz = fz * iz + rz * ix, l = Math.hypot(dx, dz) || 1;
    speed = (keys.has("shift") || mag > .92 && joy.x * joy.x + joy.y * joy.y > .8 ? (player.char.bike ? 15 : 9) : (player.char.bike ? 9 : 5.2)) * mag;
    vx = dx / l * speed; vz = dz / l * speed;
  } else if (player.path && player.path.length) {
    const [tx, tz] = player.path[0], dx = tx - player.x, dz = tz - player.z, d = Math.hypot(dx, dz);
    speed = player.char.bike ? (player.run ? 14 : 8) : (player.run ? 11 : 5.2);
    if (d < .25) { player.path.shift(); if (!player.path.length) { player.path = null; targetRing.visible = false; nextStep(); } }
    else { vx = dx / d * speed; vz = dz / d * speed; if (d < speed * dt) { vx = dx / dt; vz = dz / dt; } }
  }
  if (vx || vz) {
    const ok = (x, z) => free(x, z) && !vehicleHit(x, z, .4);
    const nx = player.x + vx * dt, nz = player.z + vz * dt;
    if (ok(nx, nz)) { player.x = nx; player.z = nz; }
    else if (vehicleHit(nx, nz, .4)) { // step round a vehicle: try turning left or right
      let moved = false;
      for (const k of [.9, -.9, 1.6, -1.6]) { const c = Math.cos(k), s = Math.sin(k), ax = player.x + (vx * c - vz * s) * dt, az = player.z + (vx * s + vz * c) * dt; if (ok(ax, az)) { player.x = ax; player.z = az; moved = true; break; } }
      if (!moved) speed = 0;
    }
    else if (ok(nx, player.z)) player.x = nx;
    else if (ok(player.x, nz)) player.z = nz;
    else speed = 0;
    if (speed) player.heading = turnTo(player.heading, Math.atan2(vx, vz), dt * 10);
    // camera drifts behind when walking by click
    if (!mag && performance.now() - lastDrag > 1500) camYaw = turnTo(camYaw, player.heading, dt * .9);
  }
  player.speed = vx || vz ? Math.hypot(vx, vz) : 0;
  const g = player.char.group;
  g.position.x = player.x; g.position.z = -player.z; g.rotation.y = -player.heading;
  animateChar(player.char, player.speed, dt);
  const ph = Math.floor(player.char.phase / Math.PI); if (!player.char.bike && player.speed > .5 && ph !== player.lastStep) sfx.step(player.speed > 7); player.lastStep = ph;
}
function updateFree(dt) {   // free camera: WASD / joystick pan, glide to a clicked point
  let ix = 0, iz = 0;
  if (keys.has("w") || keys.has("arrowup")) iz += 1;
  if (keys.has("s") || keys.has("arrowdown")) iz -= 1;
  if (keys.has("a") || keys.has("arrowleft")) ix -= 1;
  if (keys.has("d") || keys.has("arrowright")) ix += 1;
  ix += joy.x; iz += joy.y;
  const iy = (keys.has("e") || keys.has("pageup") ? 1 : 0) - (keys.has("q") || keys.has("pagedown") ? 1 : 0);
  if (iy) { freeTarget = null; targetRing.visible = false; camLift(iy * (5 + camDist * .3) * (keys.has("shift") ? 2.5 : 1) * dt); }
  if (Math.hypot(ix, iz) > .08) {
    freeTarget = null; targetRing.visible = false;
    const sp = (6 + camDist * .5) * (keys.has("shift") ? 2.5 : 1), fx = Math.sin(camYaw), fz = Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    player.x += (fx * iz + rx * ix) * sp * dt; player.z += (fz * iz + rz * ix) * sp * dt;
  } else if (freeTarget) {
    const k = Math.min(1, dt * 2.2); player.x += (freeTarget[0] - player.x) * k; player.z += (freeTarget[1] - player.z) * k; camH -= camH * k;   // land at the clicked place
    if (Math.hypot(freeTarget[0] - player.x, freeTarget[1] - player.z) < .5 && camH < .3) { camH = 0; freeTarget = null; targetRing.visible = false; }
  }
  player.x = clamp(player.x, -1500, 1500); player.z = clamp(player.z, -1800, 1200);
}
function camOffset() { // yaw 0 => camera south of player looking north
  return [-Math.sin(camYaw) * Math.cos(camPitch) * camDist, Math.sin(camPitch) * camDist, Math.cos(camYaw) * Math.cos(camPitch) * camDist];
}
function updateCamera(dt) {
  applyCamInput(dt, !!camHeld);
  const [ox, oy, oz] = camOffset();
  if (mode === "free") { panX = panZ = 0; }
  else if (!spaceDown && (player.path || ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].some(k => keys.has(k)) || Math.hypot(joy.x, joy.y) > .08)) { const k = Math.max(0, 1 - dt * 2.5); panX *= k; panZ *= k; camH *= k; }   // the view slides back to the avatar once it walks
  const fx0 = player.x + panX, fz0 = player.z + panZ;
  const look = V3(fx0, 1.5 + camH, fz0);
  const want = new THREE.Vector3(fx0 + ox, 1.5 + camH + oy, -fz0 + oz);
  if (want.y < .6) want.y = .6;
  camera.position.lerp(want, 1 - Math.exp(-dt * 14));
  camera.lookAt(look);
}

/* ---------- zones, captions, POIs ---------- */
let zoneNow = null, capTimer = 0;
const seenZones = new Set();
function inZone(zn, x, z) {
  if (zn.rect) return x >= zn.rect[0] && x <= zn.rect[1] && z >= zn.rect[2] && z <= zn.rect[3];
  if (zn.poly) return pip(x, z, zn.poly);
  return zn.line ? distToLine(x, z, zn.line) < zn.w : false;
}
function zoneAt(x, z) { return ZONES.find(zn => inZone(zn, x, z)) || ROAD_ZONE; }
function setZone(zn) {
  if (zn === zoneNow) return;
  zoneNow = zn;
  $("chip").textContent = zn.title;
  const a = $("area"); a.classList.add("hide");
  // (v152, ledat) no area name card and no zone caption popping up on entering a place: they cluttered the view
  seenZones.add(zn.id);
}
function say(text, ms = 9000) {
  const c = $("caption"); c.textContent = text; c.classList.remove("hide"); $("help").classList.add("hide");
  clearTimeout(capTimer); capTimer = setTimeout(() => c.classList.add("hide"), ms);
  if (voiceOn && viVoice) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = viVoice; u.lang = "vi-VN"; u.rate = 1.02; speechSynthesis.speak(u); }
}
const poiEls = [], POI_LIFT = -2.5;   // (v100) +10 m, (v102) +5 m, (v107) pin tip anchored ~2.5 m above the roof centre (the label now stands above the tip on screen, no sliding)
function buildPOIs() {
  INFO.forEach(inf => {
    // location pin + place name only (no info panel on click)
    const b = document.createElement("div"); b.className = "tag3d poi"; b.setAttribute("role", "img"); b.setAttribute("aria-label", "Vị trí: " + inf.title);
    b.innerHTML = `<svg class="dot" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 1C6 1 1.5 5.5 1.5 11.3c0 7.6 9.2 18 9.6 18.5a1.2 1.2 0 0 0 1.8 0c.4-.5 9.6-10.9 9.6-18.5C22.5 5.5 18 1 12 1z"/><circle cx="12" cy="11.3" r="4.2"/></svg><span class="lbl"></span>`;
    { const l = b.querySelector(".lbl"), t = inf.title, w = t.split(" ");   // (v77) long names wrap onto 2 balanced lines
      if (t.length > 18 && w.length > 1) { let best = 1, bd = 1e9; for (let k = 1; k < w.length; k++) { const dd = Math.abs(w.slice(0, k).join(" ").length - w.slice(k).join(" ").length); if (dd < bd) { bd = dd; best = k; } }
        l.classList.add("two"); l.append(w.slice(0, best).join(" "), document.createElement("br"), w.slice(best).join(" ")); } else l.textContent = t; }
    $("tags").appendChild(b); b._poi = true; poiEls.push({ el: b, inf, v: V3(inf.at[0], inf.at[1] + POI_LIFT, inf.at[2]) });
  });
  const nt = document.createElement("div"); nt.className = "tag3d"; nt.innerHTML = '<div class="name-tag" id="nameTag"></div>'; $("tags").appendChild(nt);
  poiEls.nameEl = nt;
}
const tmpV = new THREE.Vector3();
function updateTags() {
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  const place = (el, v, vis) => {
    tmpV.copy(v).project(camera);
    const on = vis && tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1;
    el.style.display = on ? "" : "none";
    if (on) el.style.transform = `translate(${(tmpV.x * .5 + .5) * w}px, ${(-tmpV.y * .5 + .5) * h}px)` + (el._poi ? " translate(-50%, -100%)" : "");   // (v107) the pin's TIP sits exactly on the anchor (the inline transform used to override the CSS centring, so pins slid when turning/zooming)
  };
  for (const p of poiEls) { const d = Math.hypot(p.inf.at[0] - player.x, p.inf.at[2] - player.z); { const vis = (mode === "play" && d < 140) || (mode === "free" && d < Math.max(160, camDist * 2.5)); place(p.el, p.v, vis); if (p.ln) p.ln.visible = vis && p.el.style.display !== "none" && !document.body.classList.contains("nopins"); } p.el.classList.toggle("near", d < 45); }
  if (poiEls.nameEl) place(poiEls.nameEl, V3(player.x, player.char && player.char.parts.bird ? 2.35 : 2.25, player.z), mode === "play" && !!player.name);
  for (const f of followers) place(f.tag, V3(f.x, 2.2, f.z), mode === "play" && Math.hypot(f.x - player.x, f.z - player.z) < 40);
}
function openInfo(inf) {
  const rows = (inf.facts || []).map(([k, v]) => `<dt>${k}</dt><dd class="${v ? "" : "todo"}">${v || "Chờ số liệu từ cảng"}</dd>`).join("");
  showSheet(`<div class="kicker">${inf.kicker}</div><h2>${inf.title}</h2><p>${inf.text}</p>${rows ? `<dl>${rows}</dl>` : ""}<p class="note">Nội dung mẫu. Sẽ cập nhật khi cảng cung cấp mô tả và số liệu chính thức.</p>`);
}
function openAbout() {   // (v99) ledat: nội dung Giới thiệu giống màn hình chào mừng
  const W = document.querySelector("#step0"), q = sel => (W.querySelector(sel) || {}).innerHTML || "";
  const logo = W.querySelector(".wlogo");
  showSheet(`<div class="about">${logo ? `<img class="alogo" alt="Logo Cảng Cam Ranh" src="${logo.src}">` : ""}
    <p class="aintro">Webapp khám phá, tham quan Cảng Cam Ranh với mô hình 3D giúp chúng ta có thể đi đến từng địa điểm, vị trí toàn cảnh Cảng Cam Ranh và xung quanh Cảng, từ Văn phòng làm việc đến hiện trường khai thác nơi cầu cảng.</p><div class="anote"><div class="wh">Lưu ý</div><p>Đây là phiên bản thử nghiệm, còn có nhiều chi tiết chưa chính xác. Rất mong nhận được sự phản hồi và góp ý xây dựng để ứng dụng được hoàn thiện hơn.</p><p>Mọi ý kiến đóng góp xin liên hệ số điện thoại và Zalo <a href="tel:0919123745"><b>0919.123.745</b></a> (Tổ CNTT - Công ty Cổ phần Cảng Cam Ranh).</p></div><p class="note acopy">© 2026 Công ty Cổ phần Cảng Cam Ranh. All rights reserved.<br>Mô hình 3D máy xúc và xe JCB: iGauravRajput / Sketchfab (<a href="https://sketchfab.com/3d-models/lnt-jcb-loader-machine-3d-model-free-71d5a0da0ae341d9a742b76f40590eac" target="_blank" rel="noopener" style="color:inherit">1</a>, <a href="https://sketchfab.com/3d-models/yellow-jcb--backhoe--loader-3d-model-free-8fe80a3e1f964befa47f3e34c77c7902" target="_blank" rel="noopener" style="color:inherit">2</a>), giấy phép <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:inherit">CC BY 4.0</a>, đã chỉnh sửa.</p></div>`);
}
function showSheet(html) { $("sheetBody").innerHTML = html; $("sheet").hidden = false; }
function hideSheet() { $("sheet").hidden = true; }

/* ---------- plan canvas (minimap + big map) ---------- */
/* the big map and minimap use the annotated Google Maps image of the port (1 px ≈ 1.1 m) */
const PLAN = { X: x => x / MPX + GATE_PX[0] - MAP_PX.x0, Y: z => GATE_PX[1] - z / MPX - MAP_PX.y0, x: X => (X + MAP_PX.x0 - GATE_PX[0]) * MPX, z: Y => (GATE_PX[1] - Y - MAP_PX.y0) * MPX };
let planCanvas;
function buildPlan() {
  planCanvas = document.createElement("canvas"); planCanvas.width = MAP_PX.w; planCanvas.height = MAP_PX.h;
  const g = planCanvas.getContext("2d"); g.fillStyle = "#3a5560"; g.fillRect(0, 0, MAP_PX.w, MAP_PX.h);
  const img = new Image(); img.onload = () => g.drawImage(img, 0, 0); img.src = MAP_IMG;
}
function drawMini() {
  const c = $("mini"), g = c.getContext("2d"), S = c.width, R = S / 2, span = 200; // metres across
  const k = S / (span / MPX);
  g.save(); g.clearRect(0, 0, S, S); g.beginPath(); g.arc(R, R, R, 0, 7); g.clip();
  g.fillStyle = "#3a5560"; g.fillRect(0, 0, S, S);
  g.translate(R, R); g.scale(k, k);
  g.drawImage(planCanvas, -PLAN.X(player.x), -PLAN.Y(player.z));
  g.setTransform(1, 0, 0, 1, 0, 0);
  // view cone
  g.translate(R, R); g.rotate(camYaw);
  g.fillStyle = "rgba(242,135,58,.28)"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * .8, -Math.PI / 2 - .5, -Math.PI / 2 + .5); g.closePath(); g.fill();
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(R, R); g.rotate(player.heading);
  g.fillStyle = "#fff"; g.strokeStyle = "#f2873a"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, -16); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
/* ---------- (v183) simple 2D map: the model is drawn ONCE from straight above into a picture; while the map is open the 3D view stops drawing ---------- */
const MAP3D = { on: false, img: null, v: null, goal: null, pop: null, els: null, dirty: true, B: { x0: -480, x1: 400, z0: -1100, z1: 460 } };
const MAP_IC = {
  office: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2"/></svg>',
  gate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 21V6M20 21V6M4 9h16M4 6l3-3M20 6l-3-3M9 9v12M15 9v12"/></svg>',
  wh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10"/></svg>',
  scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 18h18M5 18v-4h14v4M12 14V6M8 6h8"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 8h18v11H3zM7 8v11M11 8v11M15 8v11M3 8l2-4h14l2 4"/></svg>',
  pile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M2 20 9 8l4 5 3-3 6 10Z"/></svg>',
  ship: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h18l-3 5H6ZM6 15V9h12v6M12 9V4M9 6h6"/></svg>'
};
const MAP_ZONES = () => [
  { title: "Văn phòng Cảng Cam Ranh", kicker: "Khu văn phòng làm việc", zone: "van-phong", spawn: FOCUS[0].spawn, ic: "office", info: "Văn phòng Cảng Cam Ranh" },
  { title: "Cổng Cảng Cam Ranh", kicker: "Cổng kiểm soát", zone: "cong", spawn: [0, -10], ic: "gate", info: "Cổng kiểm soát" },
  { title: "Cụm kho K3 - K7", kicker: "Khu kho bãi", zone: "nha-kho", spawn: [-8, -45], ic: "wh", info: "KHO K3, K4" },   // (v230, ledat) renamed
  { title: "Trạm cân", kicker: "Khu kho bãi", zone: "tram-can", spawn: [-8, -214], ic: "scale", info: "Trạm cân" },
  { title: "Kho bãi Dacinco", kicker: "Khu kho bãi", zone: "dacinco", spawn: [-12, -380], ic: "box", info: "Kho bãi Dacinco" },
  { title: "Bãi dăm Đại Thắng", kicker: "Khu kho bãi", zone: "dam-go", spawn: [-218, -366], ic: "pile", info: "Công ty Chế biến Dăm gỗ Đại Thắng" },   // (v230, ledat)
  { title: "Bãi dăm gỗ Khánh Hưng", kicker: "Khu kho bãi", zone: "khanh-hung", spawn: [10, -560], ic: "pile", info: "Bãi dăm gỗ Khánh Hưng" },
  { title: "Bãi đá Thanh Sang", kicker: "Khu kho bãi", zone: "thanh-sang", spawn: [30, -690], ic: "pile", info: "Bãi đá Thanh Sang" },
  { title: "Trung tâm Khai thác", kicker: "Khu cầu cảng", zone: "ttkt", spawn: [-90.8, -711.4], ic: "office", info: "Trung tâm khai thác" },   // (v230, ledat)
  { title: "Cầu cảng", kicker: "Bến 3 vạn · Bến 5 vạn", text: FOCUS[2].desc, spawn: FOCUS[2].spawn, ic: "ship", info: "Cầu cảng" }
];
function mapSnapshot(ppmSet) {   // straight-down orthographic picture of the whole port (v229: fallback only; the map normally loads the fixed map3d.jpg)
  const B = MAP3D.B, ppm = ppmSet || (isTouch ? 1.2 : 1.8), cap = Math.min(4096, renderer.capabilities.maxTextureSize || 4096);
  const W = Math.min(cap, Math.round((B.x1 - B.x0) * ppm)), H = Math.min(cap, Math.round((B.z1 - B.z0) * ppm));
  const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, hw = (B.x1 - B.x0) / 2, hh = (B.z1 - B.z0) / 2;
  const oc = new THREE.OrthographicCamera(-hw, hw, hh, -hh, 10, 2000); oc.position.copy(V3(cx, 900, cz)); oc.up.set(0, 0, -1); oc.lookAt(V3(cx, 0, cz)); oc.updateMatrixWorld();
  const rt = new THREE.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const hide = []; scene.traverse(o => { if (o.visible && (o.isSprite || (o.isMesh && o.geometry && o.geometry.type === "SphereGeometry" && o.renderOrder === -1))) { hide.push(o); } });
  if (player.char) hide.push(player.char.group); for (const f of followers) if (f.c) hide.push(f.c.group);
  if (typeof targetRing !== "undefined") hide.push(targetRing);
  const vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
  const fog = [scene.fog.near, scene.fog.far], sc = sun.shadow.camera, sh = [sc.left, sc.right, sc.top, sc.bottom, sc.far], st = sun.target.position.clone();
  scene.fog.near = 1e5; scene.fog.far = 2e5;
  sun.target.position.copy(V3(cx, 0, cz)); sun.position.copy(sun.target.position).add(new THREE.Vector3(SUN[0], SUN[1], -SUN[2]).multiplyScalar(900));
  sc.left = -hh * 1.1; sc.right = hh * 1.1; sc.top = hh * 1.1; sc.bottom = -hh * 1.1; sc.far = 2500; sc.updateProjectionMatrix(); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
  DCULL.off(); cullDetail(true);   // (v189) the top-down picture shows every part
  try { renderer.setRenderTarget(rt); renderer.render(scene, oc); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); } finally { renderer.setRenderTarget(null); }
  const g = cv.getContext("2d"), img = g.createImageData(W, H);
  for (let r = 0; r < H; r++) img.data.set(px.subarray((H - 1 - r) * W * 4, (H - r) * W * 4), r * W * 4);
  g.putImageData(img, 0, 0);
  hide.forEach((o, i) => o.visible = vis[i]); scene.fog.near = fog[0]; scene.fog.far = fog[1];
  [sc.left, sc.right, sc.top, sc.bottom, sc.far] = sh; sc.updateProjectionMatrix(); sun.target.position.copy(st);
  rt.dispose(); mapLevels(cv); return cv;
}
/* (v228) map pyramid: half and quarter size copies, so a zoomed-out view draws a small image instead of the full snapshot every frame */
function mapLevels(cv) {
  const B = MAP3D.B; MAP3D.ppm = cv.width / (B.x1 - B.x0);
  const half = c => { const h = document.createElement("canvas"); h.width = Math.max(1, c.width >> 1); h.height = Math.max(1, c.height >> 1); const hg = h.getContext("2d"); hg.imageSmoothingQuality = "high"; hg.drawImage(c, 0, 0, h.width, h.height); return h; };
  const c2 = half(cv), c4 = half(c2); MAP3D.levels = [cv, c2, c4];
  if (window.createImageBitmap) MAP3D.levels.forEach((c, k) => createImageBitmap(c).then(bm => { MAP3D.levels[k] = bm; MAP3D.dirty = true; }).catch(() => {}));
}
/* (v229, ledat) the map is a fixed, pre-rendered 3D picture (map3d.jpg, made offline from the model and colour-graded like an illustrated map):
   it is fetched quietly after start-up, so opening the map is instant and nothing is rendered on the device; the live snapshot stays as a fallback */
function loadMapImage() {
  if (MAP3D.loading) return MAP3D.loading;
  const tryImg = src => new Promise((ok, no) => { const im = new Image(); im.decoding = "async"; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); im.onerror = no; im.src = src; });
  return (MAP3D.loading = tryImg("map3d.jpg?v=258").catch(() => fetch("map3d_jpg.txt?v=258").then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => tryImg(t.trim())))
    .then(im => { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); MAP3D.img = c; mapLevels(c); MAP3D.dirty = true; return c; })
    .catch(() => null));
}
setTimeout(loadMapImage, 2500);
/* view: centre (x, z) in site metres, s = screen px per metre, r = screen rotation (landscape: north to the left, so office → gate → wharf reads left to right) */
function mapSize() { const r = $("app").getBoundingClientRect(); return [r.width, r.height]; }
function mapHome() {
  const [w, h] = mapSize(), land = w >= h, r = land ? -Math.PI / 2 : 0, B = MAP3D.B;
  const along = 1340, across = 620, pad = land ? [w - 150, h - 150] : [w - 30, h - 190];
  const s = land ? Math.min(pad[0] / along, pad[1] / across) : Math.min(pad[0] / across, pad[1] / along);
  return { x: -60, z: -350 + (land ? 0 : 45 / s), s, r };
}
function mapXY(x, z, V = MAP3D.v) {   // site → screen px
  const [w, h] = mapSize(), u = (x - V.x) * V.s, q = -(z - V.z) * V.s, c = Math.cos(V.r), sn = Math.sin(V.r);
  return [w / 2 + u * c - q * sn, h / 2 + u * sn + q * c];
}
function mapGround(sx, sy, V = MAP3D.v) {   // screen px (client) → site
  const a = $("app").getBoundingClientRect(), dx = sx - a.left - a.width / 2, dy = sy - a.top - a.height / 2, c = Math.cos(V.r), sn = Math.sin(V.r);
  const u = dx * c + dy * sn, q = -dx * sn + dy * c; return [V.x + u / V.s, V.z - q / V.s];
}
function mapClampS(s) { const h = mapHome(); return clamp(s, h.s * .7, 9); }
function drawMap2D() {
  const cv = $("m2c"), [w, h] = mapSize(), dpr = Math.min(2, devicePixelRatio || 1), V = MAP3D.v, G = MAP3D.goal;
  if (G) { const k = .2; let moved = false; for (const key of ["x", "z", "s"]) { const d = G[key] - V[key]; if (Math.abs(d) > (key === "s" ? 1e-4 : .05)) { V[key] += d * k; moved = true; } else V[key] = G[key]; } if (!moved) MAP3D.goal = null; MAP3D.dirty = true; }
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); MAP3D.dirty = true; }
  if (MAP3D.dirty && MAP3D.img) {
    const g = cv.getContext("2d"), B = MAP3D.B; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#165894"; g.fillRect(0, 0, cv.width, cv.height);   // (v229) deep sea, matches the map picture edges
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.translate(w / 2, h / 2); g.rotate(V.r); g.scale(V.s, V.s);
    // (v228) pick the smallest pyramid level that still has enough pixels, and only the part of it on screen; smooth "high" only once the view settles
    const need = V.s * dpr, Ls = MAP3D.levels || [MAP3D.img]; let lv = 0; while (lv < Ls.length - 1 && MAP3D.ppm / (1 << (lv + 1)) >= need * .9) lv++;
    const im = Ls[lv], k = im.width / (B.x1 - B.x0), moving = !!G || performance.now() - (MAP3D.touched || 0) < 180;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = moving ? "low" : "high";
    const rad = Math.hypot(w, h) / 2 / V.s + 4, sx0 = Math.max(0, (V.x - rad - B.x0) * k), sx1 = Math.min(im.width, (V.x + rad - B.x0) * k), sy0 = Math.max(0, (B.z1 - (V.z + rad)) * k), sy1 = Math.min(im.height, (B.z1 - (V.z - rad)) * k);
    if (sx1 > sx0 && sy1 > sy0) g.drawImage(im, sx0, sy0, sx1 - sx0, sy1 - sy0, B.x0 - V.x + sx0 / k, -(B.z1 - V.z) + sy0 / k, (sx1 - sx0) / k, (sy1 - sy0) / k);
    MAP3D.hq = !moving; if (moving) MAP3D.settle = true;
  }
  const labs = MAP3D.dirty; MAP3D.dirty = false;
  if (MAP3D.settle && !G && performance.now() - (MAP3D.touched || 0) >= 180) { MAP3D.settle = false; MAP3D.dirty = true; }   // one sharp redraw after panning stops
  if (labs) placeMapLabels();
}
function placeMapLabels() {
  const [w, h] = mapSize(), V = MAP3D.v, E = MAP3D.els;
  const put = (el, x, z, extra = "", m = 40) => { const [sx, sy] = mapXY(x, z); const on = sx > -m && sx < w + m && sy > -m && sy < h + m; el.style.display = on ? "" : "none"; if (on) el.style.transform = `translate(${sx}px, ${sy}px)` + extra; return on ? [sx, sy] : null; };
  const boxes = [];
  for (const p of E.pins) {
    const at = put(p.el, p.at[0], p.at[1], "", 200); if (!at) continue; p.fw = p.fw || p.el.offsetWidth || 160;   /* (v228) measured once: reading offsetWidth after each write forced a layout per pin */
    p.fh = p.fh || p.el.offsetHeight || 34; let lift = 0; while (lift < 150 && boxes.some(b => at[0] - p.fw / 2 - 6 < b[1] && at[0] + p.fw / 2 + 6 > b[0] && at[1] - lift - p.fh < b[2] + 4 && at[1] - lift > b[2] - b[3] - 4)) lift += 20;
    boxes.push([at[0] - p.fw / 2, at[0] + p.fw / 2, at[1] - lift, p.fh + 8]);
    p.el.style.setProperty("--stem", lift + "px"); p.el.style.transform += ` translate(-50%, calc(-100% - ${8 + lift}px))`;
  }
  const near = V.s > mapHome().s * 1.6;
  for (const l of E.labs) {   // (v184) small labels that would cover a pin or another label stay hidden
    if (!near) { l.el.style.display = "none"; continue; }
    const at = put(l.el, l.inf.at[0], l.inf.at[2], " translate(-50%, -50%)"); if (!at) continue;
    const lw = l.lw || (l.lw = l.el.offsetWidth), lh = l.lh || (l.lh = l.el.offsetHeight), x0 = at[0] - lw / 2, x1 = at[0] + lw / 2, y0 = at[1] - lh / 2, y1 = at[1] + lh / 2;
    if (boxes.some(b => x0 < b[1] + 3 && x1 > b[0] - 3 && y0 < b[2] + 3 && y1 > b[2] - b[3] - 3)) { l.el.style.display = "none"; continue; }
    boxes.push([x0, x1, y1, lh]);
  }
  for (const l of E.geo) { let a = l.road ? l.ang + V.r : 0; if (Math.cos(a) < -1e-6) a += Math.PI; put(l.el, l.x, l.z, ` translate(-50%, -50%) rotate(${a}rad)`, 200); }
  put(E.me, player.x, player.z); E.me.firstChild.style.transform = `rotate(${(V.r + (typeof player.heading === "number" ? player.heading : 0))}rad)`;
  const P = MAP3D.pop, pop = $("m3pop");
  if (P) { pop.hidden = false; const pinned = !P.free && !P.lab; put(pop, P.at[0], P.at[1], pinned ? " translate(-50%, calc(-100% - 60px))" : " translate(-50%, calc(-100% - 18px))", 400); if (!pinned) put(E.pick, P.at[0], P.at[1]); else E.pick.style.display = "none"; }
  else { pop.hidden = true; E.pick.style.display = "none"; }
  $("m3needle").style.transform = `rotate(${V.r}rad)`;
  { const nice = [10, 20, 50, 100, 200, 500, 1000]; let m = nice[0]; for (const n of nice) if (n * V.s <= 140) m = n;
    const s = $("m3scale"); s.lastChild.style.width = (m * V.s).toFixed(0) + "px"; s.firstChild.textContent = m >= 1000 ? m / 1000 + " km" : m + " m"; }
}
function buildMap3D() {
  const L = $("m3labels"), list = $("m3list"), zs = MAP_ZONES(), E = MAP3D.els = { pins: [], labs: [], geo: [] };
  zs.forEach(z => {
    const zn = ZONES.find(q => q.id === z.zone), inf = INFO.find(i => i.title === z.info); z.text = z.text || (zn && zn.caption) || ""; z.at = inf ? [inf.at[0], inf.at[2]] : z.spawn;
    const b = document.createElement("button"); b.className = "m3pin"; b.innerHTML = `<span class="m3i">${MAP_IC[z.ic]}</span><span>${z.title}</span>`;
    b.onclick = e => { e.stopPropagation(); mapGo(z.spawn); }; L.appendChild(b);
    const c = document.createElement("button"); c.innerHTML = MAP_IC[z.ic] + z.title; c.onclick = () => mapGo(z.spawn); list.appendChild(c);
    E.pins.push({ el: b, chip: c, z, at: z.at });
  });
  const main = new Set(zs.map(z => z.info).concat(zs.map(z => z.title), ["Cổng cảng", "Kho K3, K4", "KHO K3, K4", "Văn phòng", "Cổng Cảng Cam Ranh"]));
  for (const inf of INFO) {
    if (main.has(inf.title)) continue;
    const b = document.createElement("button"); b.className = "m3lab"; b.textContent = inf.title;
    b.onclick = e => { e.stopPropagation(); mapGo([inf.at[0], inf.at[2]]); };
    L.appendChild(b); E.labs.push({ el: b, inf });
  }
  const geo = (t, x, z, road, ang = 0) => { const el = document.createElement("div"); el.className = "m2geo" + (road ? " road" : ""); el.textContent = t; L.appendChild(el); E.geo.push({ el, x, z, road, ang }); };
  // (v185) no place-name texts on the map (road / bay names were too busy)
  E.me = document.createElement("div"); E.me.className = "m3me"; E.me.style.zIndex = 0; E.me.innerHTML = '<svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="#1e6fd9" stroke="#fff" stroke-width="3"/><path d="M17 8 23 24 17 20 11 24Z" fill="#fff"/></svg>'; L.prepend(E.me);   // under the pins
  E.pick = document.createElement("div"); E.pick.className = "m3pick"; L.appendChild(E.pick);
  // input: drag to pan, wheel / pinch to zoom, tap to pick a point
  const cv = $("m2c"), pts = new Map(); let g = null;
  const two = () => { const [a, b] = [...pts.values()]; return { mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
  const zoomAt = (f, cx, cy) => { MAP3D.touched = performance.now(); const V = MAP3D.v, p = mapGround(cx, cy), ns = mapClampS(V.s * f); V.s = ns; const q = mapGround(cx, cy); V.x += p[0] - q[0]; V.z += p[1] - q[1]; MAP3D.goal = null; MAP3D.dirty = true; };
  const panPx = (x0, y0, x1, y1) => { MAP3D.touched = performance.now(); const V = MAP3D.v, p = mapGround(x0, y0), q = mapGround(x1, y1); V.x = clamp(V.x + p[0] - q[0], MAP3D.B.x0, MAP3D.B.x1); V.z = clamp(V.z + p[1] - q[1], MAP3D.B.z0, MAP3D.B.z1); MAP3D.goal = null; MAP3D.dirty = true; };
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    g = pts.size === 1 ? { lx: e.clientX, ly: e.clientY, moved: 0, t0: performance.now() } : Object.assign(two(), { pinch: true, moved: 99 }); cv.classList.add("drag"); });
  cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p || !g) return; p.x = e.clientX; p.y = e.clientY;
    if (g.pinch) { if (pts.size < 2) return; const n = two(); panPx(g.mx, g.my, n.mx, n.my); zoomAt(n.d / Math.max(20, g.d), n.mx, n.my); Object.assign(g, n); return; }
    g.moved += Math.abs(e.clientX - g.lx) + Math.abs(e.clientY - g.ly); if (g.moved > 4) { panPx(g.lx, g.ly, e.clientX, e.clientY); g.lx = e.clientX; g.ly = e.clientY; } });
  const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
    if (g && !g.pinch && !pts.size && g.moved < 8 && e.type === "pointerup" && performance.now() - g.t0 < 600) {
      const p = mapGround(e.clientX, e.clientY); let best = null, bd = 1e9;
      for (const q of E.labs) { const d = Math.hypot(q.inf.at[0] - p[0], q.inf.at[2] - p[1]); if (d < bd) { bd = d; best = q.inf.title; } }
      for (const q of E.pins) { const d = Math.hypot(q.at[0] - p[0], q.at[1] - p[1]); if (d < bd) { bd = d; best = q.z.title; } }
      mapSelect({ title: "Vị trí đã chọn", kicker: bd < 70 ? "Gần " + best : "Điểm trên bản đồ", text: "", spawn: p, at: p, free: true }, false);
    }
    if (!pts.size) { g = null; cv.classList.remove("drag"); } else { const [q] = [...pts.values()]; g = { lx: q.x, ly: q.y, moved: 99, t0: 0 }; } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); let d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1); d = clamp(d, -240, 240); zoomAt(Math.exp(-d * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY); }, { passive: false });
  const zoomBtn = f => { const V = MAP3D.v; MAP3D.goal = { x: V.x, z: V.z, s: mapClampS(V.s * f) }; };
  $("m3in").onclick = () => zoomBtn(1.6); $("m3out").onclick = () => zoomBtn(1 / 1.6);
  $("m2me").onclick = () => { MAP3D.goal = { x: player.x, z: player.z, s: Math.max(MAP3D.v.s, mapHome().s * 2.5) }; };
  $("m3home").onclick = () => { MAP3D.pop = null; const h = mapHome(); MAP3D.v.r = h.r; MAP3D.goal = { x: h.x, z: h.z, s: h.s }; };
  $("m3px").onclick = () => { MAP3D.pop = null; MAP3D.dirty = true; };
  $("m3go").onclick = () => { const p = MAP3D.pop; if (!p) return; try { sfx.click(); } catch (e) {} travel(p.spawn[0], p.spawn[1]); };
  addEventListener("resize", () => { if (MAP3D.on) { const h = mapHome(); if (h.r !== MAP3D.v.r) { MAP3D.v.r = h.r; } MAP3D.v.s = mapClampS(MAP3D.v.s); MAP3D.dirty = true; } });
  addEventListener("keydown", e => {
    if (!MAP3D.on) return;
    const k = e.key.toLowerCase(), V = MAP3D.v, st = 80 / V.s, [w, h] = mapSize();
    if (k === "escape" || k === "m") { if (k === "escape" && MAP3D.pop) { MAP3D.pop = null; MAP3D.dirty = true; } else closeMap(); }
    else if (["w", "arrowup", "s", "arrowdown", "a", "arrowleft", "d", "arrowright"].includes(k)) {
      const dx = k === "a" || k === "arrowleft" ? -80 : k === "d" || k === "arrowright" ? 80 : 0, dy = k === "w" || k === "arrowup" ? -80 : k === "s" || k === "arrowdown" ? 80 : 0;
      const a = $("app").getBoundingClientRect(), p = mapGround(a.left + w / 2 + dx, a.top + h / 2 + dy); MAP3D.goal = { x: p[0], z: p[1], s: V.s }; }
    else if (k === "+" || k === "=") zoomBtn(1.4); else if (k === "-" || k === "_") zoomBtn(1 / 1.4);
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
}
function mapGo(p) {   // (v184) clicking a label goes straight there; (v188) jump at once, so leftover drag inertia or a held key can no longer cancel a slow glide
  try { sfx.click(); } catch (e) {}
  camStop(); keys.clear(); joy.x = joy.y = 0;
  if (mode === "free") { closeMap(); hideSheet(); player.x = p[0]; player.z = p[1]; camH = 0; freeTarget = null; camDist = clamp(camDist, 45, 160); lastDrag = performance.now(); showRing(p); setZone(zoneAt(p[0], p[1])); }
  else travel(p[0], p[1]);
}
function mapSelect(z, fly) {
  MAP3D.pop = z; MAP3D.dirty = true;
  $("m3pk").textContent = z.kicker || ""; $("m3pt").textContent = z.title; $("m3pd").textContent = z.text ? (z.text.length > 150 ? z.text.slice(0, 147).replace(/\s+\S*$/, "") + "…" : z.text) : "";
  for (const p of MAP3D.els.pins) { p.el.classList.toggle("on", p.z === z); p.chip.classList.toggle("on", p.z === z); }
  const [w, h] = mapSize(), [sx, sy] = mapXY(z.at[0], z.at[1]);
  if (fly) MAP3D.goal = { x: z.at[0], z: z.at[1], s: Math.max(MAP3D.v.s, mapHome().s * 2.2) };
  else if (sy < 260 || sx < 150 || sx > w - 150) MAP3D.goal = { x: z.at[0], z: z.at[1], s: MAP3D.v.s };   // keep the card on screen
}
function openMap() {
  const first = !MAP3D.els; if (first) buildMap3D();
  hideSheet(); MAP3D.on = true; MAP3D.pop = null; document.body.classList.add("map3d"); $("m3d").hidden = false; keys.clear();
  MAP3D.v = mapHome(); MAP3D.goal = null; MAP3D.dirty = true;
  for (const p of MAP3D.els.pins) { p.el.classList.remove("on"); p.chip.classList.remove("on"); }
  $("m2at").textContent = zoneAt(player.x, player.z).title;
  $("m2wait").hidden = !!MAP3D.img;
  if (!MAP3D.img) loadMapImage().then(c => { if (!c && !MAP3D.img) { try { MAP3D.img = mapSnapshot(); } catch (e) { console.warn("map", e); } } $("m2wait").hidden = true; MAP3D.dirty = true; });
}
function closeMap() {
  if (!MAP3D.on) return;
  MAP3D.on = false; MAP3D.pop = null; document.body.classList.remove("map3d"); $("m3d").hidden = true;
}
/* which leg of the trip a point belongs to: outside (office, town), the port up to the warehouses, or the wharf */
const regionOf = (x, z) => (z > 6 || pip(x, z, SITE.office)) ? "office" : (z < -840 ? "wharf" : "gate");
function walkTo(x, z, run) {
  const p = findPath(player.x, player.z, x, z); if (!p) return false;
  player.path = p; player.run = run; showRing(p[p.length - 1]); return true;
}
function travel(x, z) {
  closeMap(); hideSheet();
  if (mode === "free") { freeTarget = [x, z]; showRing(freeTarget); return; }
  const from = regionOf(player.x, player.z), to = regionOf(x, z);
  if (tourMode === "car" && from !== to && (car.at === from || (car.at === "mid" && regionOf(car.x, car.z) === from))) {
    const door = carDoor();
    player.queue = [{ ride: to }, { walk: [x, z], run: true }];
    if (Math.hypot(door[0] - player.x, door[1] - player.z) > 1.5) walkTo(door[0], door[1], true); else nextStep();
  } else { player.queue = []; walkTo(x, z, true); }
}
function nextStep() {
  const s = player.queue && player.queue.shift(); if (!s) return;
  if (s.ride) startRide(s.ride);
  else if (s.walk) { if (!walkTo(s.walk[0], s.walk[1], s.run)) nextStep(); }
}

/* ---------- company car: office -> Nguyễn Trọng Kỷ -> port gate -> road to the wharf ---------- */
const CAR_ROUTE = roundCorners(SITE.ntk.slice(2, -1).concat(SITE.portRoad.slice(0, -1)), 14);   /* ends where the approach meets the deck: the deck lanes belong to the trucks */   // road centre line; the car keeps to the right-hand lane
const CAR_LEN = lineLen(CAR_ROUTE), LANE = 3.1, PULL_LANE = 4.3;
const routeS = (x, z) => { let best = 1e9, bs = 0, acc = 0; for (let i = 0; i < CAR_ROUTE.length - 1; i++) { const [ax, az] = CAR_ROUTE[i], [bx, bz] = CAR_ROUTE[i + 1], l = Math.hypot(bx - ax, bz - az), t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l * l), 0, 1), d = Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z); if (d < best) { best = d; bs = acc + t * l; } acc += l; } return bs; };
const STOPS = { office: routeS(...OFF(12, 0)) + 16, gate: routeS(0, 13), wharf: CAR_LEN - 3 };
const car = { g: null, x: 0, z: 0, heading: 0, s: 0, lat: LANE, v: 0, at: "office", ride: null, hl: 2.3, hw: .95 };
function buildCar() {
  const g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, .62, 4.6), m(0xf4f5f3)); body.position.y = .62;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, .55, 2.4), m(0x22333d)); cabin.position.set(0, 1.2, .15);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.58, .06, 2.1), m(0xf4f5f3)); roof.position.set(0, 1.5, .2);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.82, .1, 4.4), m(0x1f5f86)); stripe.position.y = .7;
  const hl = new THREE.Mesh(new THREE.BoxGeometry(1.5, .12, .04), m(0xfff6d8)); hl.position.set(0, .78, -2.31);
  const tl = new THREE.Mesh(new THREE.BoxGeometry(1.5, .12, .04), m(0xc0262d)); tl.position.set(0, .78, 2.31);
  tl.material.emissive = new THREE.Color(0); car.tail = tl.material;
  g.add(body, cabin, roof, stripe, hl, tl);
  for (const [x, z] of [[-.85, -1.45], [.85, -1.45], [-.85, 1.45], [.85, 1.45]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .24, 14), m(0x1b1e21)); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); g.add(w); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(g); car.g = g; placeCar(); g.visible = false;   // (v99) ledat: bỏ xe con đậu cố định trước cổng VP (chế độ đi xe không còn dùng)
}
function placeCar() { car.g.position.copy(V3(car.x, 0, car.z)); car.g.rotation.y = -car.heading; }
function setCarPos(s, lat, dir) { // s along the centre line, lat = sideways offset (+ = right of the office-to-wharf direction)
  const p = pointAt(CAR_ROUTE, s); car.s = s; car.lat = lat; car.fwd = [p.dx, p.dz];
  car.x = p.x + p.dz * lat; car.z = p.z - p.dx * lat; car.dir = dir; car.travel = [p.dx * dir, p.dz * dir];
}
function parkCar(at) { setCarPos(STOPS[at], PULL_LANE, 1); car.heading = Math.atan2(car.fwd[0], car.fwd[1]); car.at = at; car.v = 0; placeCar(); }
function carDoor() { // passenger side = right of the way the car faces (kerb side); the other side if that is water or blocked
  const s = Math.sin(car.heading), c = Math.cos(car.heading), r = [car.x + c * 2.2, car.z - s * 2.2], l = [car.x - c * 2.2, car.z + s * 2.2];
  return free(r[0], r[1]) ? r : l;
}
const RIDE_TEXT = {
  gate: "Lên xe ô tô con, đi dọc đường Nguyễn Trọng Kỷ khoảng 300 m xuống cổng cảng.",
  wharf: "Xe chạy theo đường ra cầu cảng khoảng 900 m, qua nhà kho, trạm cân và các kho bãi, tới Bến 3 vạn và Bến 5 vạn.",
  office: "Lên xe, quay về văn phòng làm việc trên đường Nguyễn Trọng Kỷ."
};
function startRide(to) {
  if (!STOPS.hasOwnProperty(to) || to === car.at) { nextStep(); return; }
  const from = car.s, target = STOPS[to], pause = null;
  car.ride = { from, target, to, s: from, dir: Math.sign(target - from), pause, paused: 0, waited: 0, honk: -9 };
  mode = "ride"; player.char.group.visible = false; followers.forEach(f => f.c.group.visible = false); targetRing.visible = false; hideSheet();
  $("act").hidden = true; $("act2").hidden = true; $("skip").hidden = false; $("stopCar").hidden = false; document.body.classList.add("riding");
  camDist = 21; camPitch = .42; sfx.door();
  say(car.at === "office" ? RIDE_TEXT.gate : RIDE_TEXT[to], 8000);
}
function updateRide(dt) {
  const r = car.ride, t = clock.elapsedTime;
  if (r.paused > 0) { r.paused -= dt; car.v = 0; if (r.paused <= 0) say(RIDE_TEXT.wharf, 8000); car.tail.emissive.setHex(0x991111); return followCar(dt); }
  const goal = r.pause !== null ? r.pause : r.target, left = Math.abs(goal - r.s), done = Math.abs(r.s - r.from);
  let vmax = clamp(Math.min(done * .9 + 3, left * .9 + 1.5), 1.5, 15);
  if (r.pullOver) vmax = Math.min(vmax, left * 1.2 + .6);
  // look ahead in the travel direction; keep right, move over to pass people/vehicles in the lane, brake if that is not possible
  const [fx, fz] = car.travel || [0, 1], q = car.lat * r.dir, base = r.pullOver ? PULL_LANE : LANE, edge = 4.6;
  vmax = Math.min(vmax, barrierLimit(car, fx, fz));
  const others = peopleList();   // vehicles are sampled along their length so a long truck on a bend is seen as it really lies
  let oncoming = Infinity;          // nearest vehicle coming the other way (the road is narrow: no overtaking while one is near)
  for (const o of vehicles) if (o !== car && !o.hidden) {
    const sx = Math.sin(o.heading), sz = Math.cos(o.heading), dot = sx * fx + sz * fz, vs = (o.v || 0) * dot;
    for (let k = -1; k <= 1.001; k += .25) others.push({ x: o.x + sx * k * o.hl, z: o.z + sz * k * o.hl, r: o.hw, veh: o, vs });
    const rx = o.x - car.x, rz = o.z - car.z, a = rx * fx + rz * fz - o.hl - car.hl;
    if (dot < -.3 && a > -4) oncoming = Math.min(oncoming, a);
  }
  for (const c of CHECKPOINTS) for (let k = -4; k <= 4; k += 2) others.push({ x: c.x + c.u[0] * k, z: c.z + c.u[1] * k, r: 1.4, fixed: true });   // booth islands
  const obs = [];
  for (const o of others) {
    const rx = o.x - car.x, rz = o.z - car.z, a = rx * fx + rz * fz - (o.hl || 0) - car.hl, l = rx * fz - rz * fx;
    if (a > -(2 * car.hl + 1.5) && a < 40) obs.push({ a, oq: q + l, need: o.r + car.hw + (o.person ? .9 : o.fixed ? .25 : .6), person: !!o.person, veh: o.veh, vs: o.vs || 0 }); // keeps alongside obstacles until fully passed
  }
  const passClear = (o) => oncoming > (o.veh ? 45 + car.v * 5 : 25 + car.v * 2.5);   // room to pull out and get back before the oncoming one arrives
  let qT = base;
  for (const o of obs) if (Math.abs(o.oq - qT) < o.need) {
    if (o.veh && o.vs > 1 && Math.abs(o.oq - q) < o.need + .5 && o.a > 0 && q > 1.5 && !passClear(o)) continue;   // stay behind a moving vehicle
    const cand = o.oq - o.need - .2;
    const clash = obs.some(p => p !== o && p.a < o.a + 18 && Math.abs(p.oq - cand) < p.need);
    if (cand > -edge && !clash && (cand > 1.2 || q < 1.5 || passClear(o))) qT = Math.min(qT, cand);
  }
  let stopAt = Infinity, forPerson = false;
  for (const o of obs) if (o.a > -.5 && Math.abs(o.oq - q) < o.need && (Math.abs(o.oq - qT) < o.need + .3 || o.a < 6)) {
    if (o.veh && o.vs > .5) { vmax = Math.min(vmax, clamp(o.vs + (o.a - 6) * .5, 0, 15)); if (o.a < 3) stopAt = Math.min(stopAt, o.a); continue; }   // follow a slower vehicle at a safe gap
    if (o.a < stopAt) { stopAt = o.a; forPerson = o.person; }
  }
  for (const o of obs) if (o.person && o.a < 22 && Math.abs(o.oq - qT) < o.need + 1.8) vmax = Math.min(vmax, 5.5);   // slow down when passing people
  if (oncoming < 35) vmax = Math.min(vmax, 7.5);
  if (car.turnErr > .35) vmax = Math.min(vmax, 1.5 + 8 * Math.max(0, Math.cos(car.turnErr)));   // crawl while swinging round   // narrow road: ease off while meeting another vehicle
  const braking = stopAt < Infinity;
  if (braking) vmax = Math.min(vmax, clamp((stopAt - 2.5) * 1.1, 0, 15));
  const v0 = car.v; car.v += clamp(vmax - car.v, -9 * dt, 3 * dt);
  if (braking && car.v < .4) { r.waited += dt; if (forPerson && r.waited > 1 && t - r.honk > 5) { r.honk = t; sfx.horn("car"); } } else r.waited = 0;
  const step = Math.min(left, car.v * dt);
  const lrMax = .1 + car.v * .2, lvWant = clamp((qT - q) * 1.1, -lrMax, lrMax);   // sideways speed eases in and out, and only while the car rolls forward
  car.lv = (car.lv || 0) + clamp(lvWant - (car.lv || 0), -2.2 * dt, 2.2 * dt);
  const qNew = q + car.lv * dt;
  r.s += r.dir * step;
  car.g.children.forEach(ch => { if (ch.geometry && ch.geometry.type === "CylinderGeometry") ch.rotation.x += car.v * dt / .33; });
  setCarPos(r.s, qNew * r.dir, r.dir);
  const yaw = Math.atan2(car.travel[0], car.travel[1]) + Math.atan2(-car.lv, Math.max(car.v, 2.5)) * .8;
  let dh = yaw - car.heading; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
  const wMax = .45 + car.v * .1;   // limited steering rate
  car.heading += clamp(dh * Math.min(1, dt * 4), -wMax * dt, wMax * dt); placeCar();
  car.turnErr = Math.abs(dh);
  car.tail.emissive.setHex(braking || car.v < v0 - .05 || car.v < .3 ? 0x991111 : 0x000000);
  if (r.to === "wharf" && !r.told && r.from < STOPS.gate && r.s > STOPS.gate + 15) { r.told = true; say(RIDE_TEXT.wharf, 8000); }
  if (Math.abs(goal - r.s) < .01) {
    if (r.pause !== null) { r.pause = null; r.paused = 2.6; say("Xe dừng ở cổng cảng để bảo vệ kiểm tra, rồi vào cảng.", 3000); }
    else return endRide();
  }
  followCar(dt);
}
function followCar(dt) {
  player.x = car.x; player.z = car.z; player.heading = car.heading;
  if (performance.now() - lastDrag > 1500) camYaw = turnTo(camYaw, car.heading, dt * 2);
}
function stopCar() { // pull over where we are and get out to look around
  const r = car.ride; if (!r || r.pullOver) return;
  const d = Math.max(7, car.v * car.v / 8 + 3);
  r.pullOver = true; r.pause = null; r.paused = 0; r.to = "mid"; r.target = r.dir > 0 ? Math.min(r.s + d, r.target) : Math.max(r.s - d, r.target);
  player.queue = []; $("stopCar").hidden = true; say("Xe tấp vào lề và dừng lại để đoàn xuống tham quan.", 3500);
}
function endRide() {
  const to = car.ride.to; car.ride = null; car.at = to; car.v = 0; car.tail.emissive.setHex(0);
  const [dx, dz] = carDoor(), spot = nearestFree(dx, dz) || [dx, dz];
  player.x = spot[0]; player.z = spot[1]; player.char.group.visible = true; sfx.door();
  const vx = dx - car.x, vz = dz - car.z; regroup(Math.atan2(-vx, -vz));   // companions step out on the door side, away from the car
  mode = "play"; $("skip").hidden = true; $("stopCar").hidden = true; document.body.classList.remove("riding"); camDist = CAM_DIST;
  say({ gate: "Đã tới cổng cảng. Xuống xe và đi bộ qua cổng để tham quan khu kho bãi.", wharf: "Đã tới cầu cảng. Xuống xe tham quan Bến 3 vạn và Bến 5 vạn.", office: "Đã về tới văn phòng làm việc.", mid: `Đã dừng xe tại ${zoneAt(player.x, player.z).title}. Xuống xe tham quan, khi xong bấm nút gần xe để đi tiếp.` }[to], 7000);
  nextStep();
}
const ACTS = { office: [["gate", "Đi ô tô xuống cổng cảng"], ["wharf", "Đi ô tô ra cầu cảng"]], gate: [["wharf", "Đi ô tô ra cầu cảng"], ["office", "Về văn phòng"]], wharf: [["gate", "Đi ô tô về cổng cảng"], ["office", "Về văn phòng"]] };
function updateAct() {
  const near = mode === "play" && tourMode === "car" && !car.ride && Math.hypot(car.x - player.x, car.z - player.z) < 8 && !(player.queue && player.queue.length);
  const [a1, a2] = car.at === "mid" ? (car.s < STOPS.gate ? [["gate", "Đi ô tô xuống cổng cảng"], ["office", "Về văn phòng"]] : [["wharf", "Đi ô tô ra cầu cảng"], ["gate", "Đi ô tô về cổng cảng"]]) : ACTS[car.at];
  if (near) { $("actText").textContent = a1[1]; $("act2Text").textContent = a2[1]; $("act").dataset.to = a1[0]; $("act2").dataset.to = a2[0]; }
  if ($("act").hidden === near) $("act").hidden = !near;
  if ($("act2").hidden === near) $("act2").hidden = !near;
}
function showRing(pt) { targetRing.position.copy(V3(pt[0], .05, pt[1])); targetRing.visible = true; }

/* ---------- input ---------- */
function setupInput() {
  const el = renderer.domElement;
  let down = null, pinch = null; const touches = new Map();
  const active = () => mode === "play" || mode === "ride" || mode === "free";
  // ground point (three.js coords) under a screen point, or null
  const gAt = (sx, sy) => { const r = el.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((sx - r.left) / r.width * 2 - 1, -(sy - r.top) / r.height * 2 + 1), camera);
    const t = -rc.ray.origin.y / rc.ray.direction.y; return t > 0 && t < camDist * 6 ? rc.ray.origin.clone().addScaledVector(rc.ray.direction, t) : null; };
  // (v247) metres per screen pixel at the looked-at point
  const pxM = () => 2 * Math.tan(camera.fov * Math.PI / 360) * camDist / Math.max(300, el.clientHeight);
  // (v247, ledat) mouse: move the view in the screen plane, 1:1 with the hand: sideways, and up / down (seen from above, up / down runs along the ground)
  const screenMove = (dx, dy) => { const s = pxM(), sp = Math.sin(camPitch), f = dy * s * sp; return [-Math.cos(camYaw) * dx * s + Math.sin(camYaw) * f, Math.sin(camYaw) * dx * s + Math.cos(camYaw) * f, dy * s * Math.cos(camPitch)]; };
  // drag the ground: site-space move that keeps the grabbed point under the hand
  const dragMove = (x0, y0, x1, y1) => { const h0 = gAt(x0, y0), h1 = gAt(x1, y1);
    const dx = x1 - x0, dy = y1 - y0, s = pxM();
    if (h0 && h1) { const mx = h0.x - h1.x, mz = h1.z - h0.z, l = Math.hypot(mx, mz), f = l > 0 ? Math.min(1, 2 * s * Math.hypot(dx, dy) / l) : 1; return [mx * f, mz * f]; }   // (v247) near the horizon the ground point runs away: never more than twice the screen distance
    return [(-Math.cos(camYaw) * dx + Math.sin(camYaw) * dy) * s, (Math.sin(camYaw) * dx + Math.cos(camYaw) * dy) * s]; };
  // zoom by log-factor z; in free view the zoom heads for the point under the cursor / between the fingers (like a map)
  const zoomAt = (z, sx, sy) => {
    const tgt = clamp(camDist * Math.exp(camPend.zoom + z), 3, camMaxD()), zz = Math.log(tgt / camDist) - camPend.zoom; camPend.zoom += zz;
    if (mode === "free" && sx !== undefined) { const h = gAt(sx, sy), f = (1 - Math.exp(zz)) * .9;
      if (camH > 1) { const r = el.getBoundingClientRect(), [mx, mz, my] = screenMove(r.left + r.width / 2 - sx, r.top + r.height / 2 - sy); camPend.px += mx * f; camPend.pz += mz * f; camPend.py += my * f; }   // raised view: zoom towards the cursor in the screen plane
      else if (h) { const gx = h.x - (player.x + camPend.px), gz = -h.z - (player.z + camPend.pz), c = Math.min(1, camDist * .9 / Math.max(1e-3, Math.hypot(gx, gz))); camPend.px += gx * c * f; camPend.pz += gz * c * f; } }
    lastDrag = performance.now(); };
  const vel = (k, v, dt) => { camSpin[k] = dt > 0 ? camSpin[k] * .5 + (v / dt) * .5 : camSpin[k]; };
  el.addEventListener("pointerdown", e => {
    el.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); camHeld = true; for (const k in camSpin) camSpin[k] = 0;
    if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; down = null; return; }
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), lt: performance.now(), moved: 0, pan: e.pointerType === "mouse" && (spaceDown && e.button === 0 || e.button === 1 || e.button === 2) };
    if (down.pan) el.style.cursor = CUR.grabbing;
  });
  el.addEventListener("pointermove", e => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && touches.size === 2) {   // two fingers: spread / pinch to zoom, move both to slide the view
      if (!active()) return;
      const [a, b] = [...touches.values()], d = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      zoomAt(Math.log(pinch.d / d), cx, cy);
      const [mx, mz] = dragMove(pinch.cx, pinch.cy, cx, cy); camPend.px += mx; camPend.pz += mz;
      pinch.d = d; pinch.cx = cx; pinch.cy = cy; return; }
    if (!down || !active()) return;
    const now = performance.now(), dt = (now - down.lt) / 1000; down.lt = now;
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (down.pan) { const [mx, mz, my] = screenMove(dx, dy); camPend.px += mx; camPend.pz += mz; camPend.py += my; vel("px", mx * .3, dt); vel("pz", mz * .3, dt); vel("py", my * .3, dt); lastDrag = now; return; }   // short glide only
    if (down.moved > 5) { const touch = e.pointerType !== "mouse", ky = touch ? .0085 : .0058, kp = touch ? .0055 : .0040;   // a little livelier on a phone
      camPend.yaw += dx * ky; camPend.pitch += dy * kp; vel("yaw", dx * ky, dt); vel("pitch", dy * kp, dt); lastDrag = now; }
  });
  const up = e => {
    touches.delete(e.pointerId); if (touches.size < 2) pinch = null; if (!touches.size) camHeld = false;
    const stale = !down || performance.now() - down.lt > 90; if (stale) for (const k in camSpin) camSpin[k] = 0;   // held still before letting go: no glide
    if (!down || !down.pan) { camSpin.px = camSpin.pz = camSpin.py = 0; } else { camSpin.yaw = camSpin.pitch = 0; }
    if (down && !down.pan) { camSpin.yaw = clamp(camSpin.yaw, -4, 4); camSpin.pitch = clamp(camSpin.pitch, -2, 2) * .5; }
    if (down && down.pan) { el.style.cursor = spaceDown ? CUR.grab : ""; down = null; return; }
    if (!down || (mode !== "play" && mode !== "free")) { down = null; return; }
    const click = down.moved < (e.pointerType === "mouse" ? 6 : 14) && performance.now() - down.t < (e.pointerType === "mouse" ? 1000 : 350) && e.type !== "pointercancel"; down = null;   // (v260) a finger held to look around, or taken over by the phone, is not a tap
    if (!click) return;
    camStop();
    // ground pick
    const r = el.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(m, camera);
    const t = -ray.ray.origin.y / ray.ray.direction.y; if (!(t > 0) || t > (mode === "free" ? 3000 : 600)) return;
    const hit = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t);
    if (mode === "free") { freeTarget = [hit.x, -hit.z]; showRing(freeTarget); hideSheet(); return; }
    const x = hit.x, z = -hit.z, p = findPath(player.x, player.z, x, z);
    if (p) { player.path = p; player.run = Math.hypot(x - player.x, z - player.z) > 60; showRing(p[p.length - 1]); hideSheet(); }
  };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("contextmenu", e => e.preventDefault());   // the right button moves the view
  el.addEventListener("mousedown", e => { if (e.button === 1) e.preventDefault(); });   // no browser auto-scroll on the middle button
  // wheel: proportional to the wheel / trackpad amount (a mouse notch ≈ 12 %, a trackpad scrolls finely); ctrl+wheel = trackpad pinch
  el.addEventListener("wheel", e => { e.preventDefault(); if (!active()) return;
    let d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1); d = clamp(d, -240, 240);
    zoomAt(d * (e.ctrlKey ? .01 : .0012), e.clientX, e.clientY); }, { passive: false });
  const setSpace = on => { spaceDown = on; if (!(down && down.pan)) el.style.cursor = on ? CUR.grab : ""; };
  addEventListener("keydown", e => {
    if (e.code === "Space" && (mode === "play" || mode === "ride" || mode === "free") && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); if (!spaceDown) setSpace(true); return; }
    if ((mode !== "play" && mode !== "free") || e.target.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(k) || (mode === "free" && ["e", "q", "pageup", "pagedown"].includes(k) && !e.ctrlKey && !e.metaKey)) { keys.add(k); e.preventDefault(); }
    if (k === "m") MAP3D.on ? closeMap() : openMap();
    if (k === "q" && mode !== "free") swapLeader();
    if (k === "escape") { hideSheet(); closeMap(); }
  });
  addEventListener("keyup", e => { if (e.code === "Space") setSpace(false); keys.delete(e.key.toLowerCase()); });
  addEventListener("blur", () => { keys.clear(); setSpace(false); });
  // joystick
  const jz = $("joy"), kn = $("knob"); let jid = null;
  const jmove = e => { const r = jz.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } kn.style.transform = `translate(${dx}px, ${dy}px)`; joy.x = dx / R; joy.y = -dy / R; };
  jz.addEventListener("pointerdown", e => { jid = e.pointerId; jz.setPointerCapture(jid); jmove(e); });
  jz.addEventListener("pointermove", e => { if (e.pointerId === jid) jmove(e); });
  const jend = () => { jid = null; joy.x = joy.y = 0; kn.style.transform = ""; };
  jz.addEventListener("pointerup", jend); jz.addEventListener("pointercancel", jend);
  $("mini").onclick = openMap; $("btnMap").onclick = openMap;
  $("mapX").onclick = closeMap;
  const go = e => { player.queue = [{ ride: e.currentTarget.dataset.to }]; player.path = null; nextStep(); };
  $("act").onclick = go; $("act2").onclick = go;
  $("stopCar").onclick = stopCar;
  $("skip").onclick = () => { const r = car.ride; if (r) { r.pause = null; r.paused = 0; r.s = r.target; const fwd = r.dir > 0; setCarPos(r.s, (r.pullOver ? PULL_LANE : LANE) * r.dir, r.dir); car.heading = Math.atan2(car.travel[0], car.travel[1]); placeCar(); endRide(); } };
  helpDefault = $("help").innerHTML; $("btnMode").onclick = openModePicker;
  $("modeClose").onclick = () => { $("start").hidden = true; };
  $("sheetX").onclick = hideSheet; $("btnAbout").onclick = openAbout; $("btnStop").onclick = () => { try { sfx.click(); } catch (e) {} player.path = null; player.queue = []; if (typeof targetRing !== "undefined") targetRing.visible = false; try { hideSheet(); } catch (e) {} openLocPicker(); }; $("btnSwap").onclick = swapLeader;
  { const setPins = on => { document.body.classList.toggle("nopins", !on); $("btnPins").setAttribute("aria-pressed", on ? "true" : "false"); try { localStorage.setItem("crPins", on ? "1" : "0"); } catch (e) {} };
    let on = true; try { on = localStorage.getItem("crPins") !== "0"; } catch (e) {} setPins(on);
    $("btnPins").onclick = () => { setPins(document.body.classList.contains("nopins")); try { sfx.click(); } catch (e) {} }; }
  setSound(SND.on); $("btnSound").onclick = () => { audioInit(); setSound(!SND.on); sfx.click(); };
  addEventListener("pointerdown", () => { if (SND.ctx && SND.ctx.state === "suspended") SND.ctx.resume(); });
  $("btnFull").onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : $("app").requestFullscreen().catch(() => {}); } catch (e) {} };
}

/* ---------- narration (only if the device has a Vietnamese voice) ---------- */
let voiceOn = false, viVoice = null;
function setupVoice() {
  if (!("speechSynthesis" in window)) return;
  const pick = () => { viVoice = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)) || null; $("btnVoice").hidden = !viVoice; };
  pick(); speechSynthesis.onvoiceschanged = pick;
  $("btnVoice").onclick = e => { voiceOn = !voiceOn; e.currentTarget.setAttribute("aria-pressed", voiceOn); if (!voiceOn) speechSynthesis.cancel(); };
}

/* ---------- start screen ---------- */
let chosen = CHARACTERS[0].id, picked = [CHARACTERS[0].id];
const typedNames = {};
const chDef = id => CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
function renderNames() {
  const box = $("names"); box.innerHTML = "";
  picked.forEach((id, i) => {
    const r = document.createElement("div"); r.className = "nr";
    r.innerHTML = `<b>${chDef(id).label}</b><input maxlength="24" autocomplete="off" placeholder="${i === 0 ? "Nhập tên của bạn" : "Tên người đi cùng"}">`;
    const inp = r.querySelector("input"); if (i === 0) inp.id = "nameIn";
    inp.value = typedNames[id] || ""; inp.oninput = () => { typedNames[id] = inp.value; };
    inp.addEventListener("keydown", e => { if (e.key === "Enter") startTour(); });
    box.appendChild(r);
  });
}
function syncPicked() {
  document.querySelectorAll("#chars .ch").forEach(b => { const k = picked.indexOf(b.dataset.id); b.setAttribute("aria-pressed", k >= 0); b.querySelector(".ord").textContent = k + 1; });
  chosen = picked[0]; renderNames();
}
function buildStart() {
  const wrap = $("chars");
  let pr;
  try {
    pr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); pr.setSize(150, 200);
  } catch (e) { pr = null; }
  const ps = new THREE.Scene(); ps.add(new THREE.HemisphereLight(0xffffff, 0x99aabb, .95)); const dl = new THREE.DirectionalLight(0xffffff, .6); dl.position.set(2, 3, -4); ps.add(dl);
  const pc = new THREE.PerspectiveCamera(30, 150 / 200, .1, 50);
  CHARACTERS.forEach((ch, i) => {
    const b = document.createElement("button"); b.className = "ch"; b.setAttribute("aria-pressed", i === 0); b.dataset.id = ch.id;
    let src = "";
    if (pr) {
      const c = makeCharacter(ch.id); c.group.rotation.y = -.4; ps.add(c.group);
      const tall = 1.95;
      pc.position.set(0, tall * .55, -tall * 2.15); pc.lookAt(0, tall * .48, 0);
      pr.render(ps, pc); src = pr.domElement.toDataURL("image/png"); ps.remove(c.group);
    }
    b.innerHTML = `<span class="ord"></span><img alt="" src="${src}"><span>${ch.label}</span>`;
    b.onclick = () => { const k = picked.indexOf(ch.id); if (k < 0) picked.push(ch.id); else if (picked.length > 1) picked.splice(k, 1); syncPicked(); };
    wrap.appendChild(b);
  });
  if (pr) { pr.dispose(); pr.forceContextLoss && pr.forceContextLoss(); }
  try { const saved = JSON.parse(localStorage.getItem("ccr3d") || "null"); if (saved && Array.isArray(saved.group)) { const ok = saved.group.filter(g => CHARACTERS.some(c => c.id === g.id)); if (ok.length) { picked = ok.map(g => g.id); ok.forEach(g => typedNames[g.id] = g.name || ""); } } } catch (e) {}
  syncPicked();
  $("goBtn").onclick = startTour;
  $("backBtn").onclick = () => { $("step1").hidden = true; $("step0").hidden = false; };
  $("goFree").onclick = () => { try { audioInit(); sfx.click(); } catch (e) {} openLocPicker(); };   // (v93) welcome → chọn điểm bắt đầu → tự khám phá
  $("locBack").onclick = () => { try { sfx.click(); } catch (e) {} $("stepLoc").hidden = true; $("step0").hidden = false; };
  const shots = {};
  if (false) TOUR_MODES.forEach((m, i) => {
    const b = document.createElement("button"); b.className = "vc"; b.dataset.mode = m.id;
    b.innerHTML = `<span class="ph">${shots[m.id] ? `<img alt="" src="${shots[m.id]}">` : ""}<span class="now">Đang dùng</span><span class="no">${pad2(i + 1)}</span><span class="ic">${m.icon}</span><span class="nm">${m.title}</span></span>`
      + `<span class="bd"><small>${m.desc}</small><span class="ft"><span class="tag">${m.tag}</span><span class="ar" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span></span>`;
    b.onclick = () => {
      audioInit(); sfx.click();
      if (inGame) return switchMode(m.id);
      tourMode = m.id;
      if (m.id === "free") return enterFree();
      $("modeEb").textContent = m.title; $("step0").hidden = true; $("step1").hidden = false;
    };
    $("modes").appendChild(b);
  });
}
const ICON = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const TOUR_MODES = [
  { id: "car", title: "Đi ô tô", icon: ICON('<path d="M5 17h14M3 13l2-6h14l2 6v4H3v-4Z"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>'),
    desc: "Lên xe ở văn phòng, chạy dọc Nguyễn Trọng Kỷ qua cổng cảng ra cầu cảng. Dừng xe xuống tham quan bất cứ lúc nào.", tag: "Xe tự chạy" },
  { id: "bike", title: "Xe máy", icon: ICON('<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M5.5 16.5 9 10h5l4.5 6.5M14 10l-1.5-3H10M15 7h3"/>'),
    desc: "Tự lái xe máy đi khắp cảng, nhanh hơn đi bộ. Cả đoàn chạy theo sau.", tag: "Tự lái" },
  { id: "walk", title: "Đi bộ", icon: ICON('<circle cx="13" cy="4.5" r="2"/><path d="m9 21 2.5-6.5L14 17v4M8.5 11.5 11 8.5l3 .5 2 3.5M11 8.5l.5 6"/>'),
    desc: "Đi bộ từ văn phòng làm việc, tự do khám phá từng khu của cảng.", tag: "Thong thả" },
  { id: "free", title: "Tự khám phá", icon: ICON('<rect x="7" y="3" width="10" height="16" rx="5"/><path d="M12 7v3M3 12a9 9 0 0 0 4 7.5M21 12a9 9 0 0 1-4 7.5"/>'),
    desc: "Không cần chọn nhân vật. Kéo để xoay 360°, phóng to thu nhỏ, chạm hoặc bấm vào đâu sẽ bay tới đó.", tag: "Góc nhìn tự do" }
];
let tourMode = "walk", freeTarget = null, inGame = false, helpDefault = "";
const FREE_HELP = isTouch ? "Kéo để xoay 360° · chụm hai ngón để phóng to, thu nhỏ · chạm vào nơi muốn xem để bay tới đó"
  : "Kéo chuột để xoay 360° · lăn chuột để phóng to, thu nhỏ · bấm vào nơi muốn xem để bay tới đó · kéo <b>chuột phải</b> để dời lên, xuống, sang ngang · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> để di chuyển · <kbd>E</kbd> lên cao, <kbd>Q</kbd> xuống thấp";
function openModePicker() {   // change the way of touring in the middle of a visit
  if (mode !== "play" && mode !== "free") return;
  document.querySelectorAll(".vc").forEach(b => b.classList.toggle("cur", b.dataset.mode === tourMode));
  $("modeClose").hidden = false; $("step1").hidden = true; $("step0").hidden = false; $("start").hidden = false;
}
/* (v93) màn hình chọn điểm bắt đầu: 5 mốc, ảnh minh họa chụp từ chính mô hình, chọn xong bay tới đó */
const LOC_ICONS = {
  office: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5l8-3v19M12 8h8v13M8 7v.01M8 11v.01M8 15v.01M16 12v.01M16 16v.01M2 21h20"/></svg>',
  gate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V7M21 21V7M2 7h20M3 11h18M8 17h13"/><circle cx="6" cy="17" r="1.6"/></svg>',
  scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20M4 18v-3h16v3"/><path d="M6 15V9h7v6M13 11h4l2 4"/><circle cx="8" cy="20" r="1"/><circle cx="17" cy="20" r="1"/></svg>',
  shed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8M7 17h10"/></svg>',
  ship: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15l2 5h14l2-5H3zM6 15V9h9v6M9 9V5h3v4M15 12h3"/><path d="M2 22c2-1 4-1 6 0s4 1 6 0 4-1 6 0"/></svg>' };
const START_POINTS = [
  { id: "van-phong", icon: "office", title: "Văn phòng làm việc", tag: "Nguyễn Trọng Kỷ", desc: "Trụ sở Công ty Cổ phần Cảng Cam Ranh, cổng gác, sân trước và sân Pickleball phía sau.", t: OFF(0, 16), yaw: null, p: .42, d: 62 },
  { id: "cong-cang", icon: "gate", title: "Cổng cầu cảng", tag: "Cách VP ~300 m", desc: "Cổng ra vào khu cảng có mái che xanh, chòi gác và barie kiểm soát người, phương tiện.", t: [0, -6], yaw: Math.PI, p: .36, d: 48 },
  { id: "tram-can", icon: "scale", title: "Trạm cân", tag: "Trong khu cảng", desc: "Cân xe hàng ra vào, ngay cạnh Tổng kho Xi măng The Vissai và Trung tâm khai thác.", t: [-12, -213], yaw: -Math.PI / 2, p: .42, d: 42 },
  { id: "cau-cang", icon: "ship", title: "Cầu cảng", tag: "Bến 3 vạn · Bến 5 vạn", desc: "Cuối đường dẫn ~900 m: tàu cập bến, cẩu bờ làm hàng, xe tải ra vào cầu tàu.", t: [-20, -880], yaw: Math.PI, p: .5, d: 120 } ];
const spYaw = sp => sp.yaw === null ? Math.atan2(SITE.officeN[0], SITE.officeN[1]) : sp.yaw;
let locShotsCache = null;
function locShots() {
  const out = {}, W = 480, H = 400;
  let rt; try { rt = new THREE.WebGLRenderTarget(W, H); } catch (e) { return out; }
  const pc = new THREE.PerspectiveCamera(50, W / H, .3, 9000), px = new Uint8Array(W * H * 4), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d"), img = cx.createImageData(W, H);
  try {
    for (const sp of START_POINTS) {
      const y = spYaw(sp), d = sp.d * .8, ox = -Math.sin(y) * Math.cos(sp.p) * d, oy = Math.sin(sp.p) * d, oz = Math.cos(y) * Math.cos(sp.p) * d, look = V3(sp.t[0], 1.5, sp.t[1]);
      pc.position.set(look.x + ox, 1.5 + oy, look.z + oz); pc.lookAt(look); pc.updateMatrixWorld();
      const sh = Math.max(60, d); sun.target.position.copy(V3(sp.t[0], 0, sp.t[1])); sun.position.copy(sun.target.position).add(new THREE.Vector3(SUN[0], SUN[1], -SUN[2]).multiplyScalar(220));
      sun.shadow.camera.left = sun.shadow.camera.bottom = -sh; sun.shadow.camera.right = sun.shadow.camera.top = sh; sun.shadow.camera.updateProjectionMatrix();
      renderer.setRenderTarget(rt); renderer.render(scene, pc); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null);
      for (let r = 0; r < H; r++) img.data.set(px.subarray((H - 1 - r) * W * 4, (H - r) * W * 4), r * W * 4);
      cx.putImageData(img, 0, 0); out[sp.id] = cv.toDataURL("image/jpeg", .86);
    }
  } catch (e) { renderer.setRenderTarget(null); }
  sun.shadow.camera.left = sun.shadow.camera.bottom = -75; sun.shadow.camera.right = sun.shadow.camera.top = 75; sun.shadow.camera.updateProjectionMatrix();
  rt.dispose(); return out;
}
function openLocPicker() {
  const wrap = $("locs");
  if (!wrap.childElementCount) {
    START_POINTS.forEach((sp, i) => {
      const b = document.createElement("button"); b.className = "vc"; b.dataset.loc = sp.id; b.setAttribute("aria-label", "Bắt đầu tại " + sp.title);
      b.innerHTML = `<span class="ph"><span class="ld">Đang tạo ảnh…</span><span class="no">${pad2(i + 1)}</span><span class="ic">${LOC_ICONS[sp.icon]}</span><span class="nm">${sp.title}</span></span>`
        + `<span class="bd"><small>${sp.desc}</small><span class="ft"><span class="tag">${sp.tag}</span><span class="ar" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span></span>`;
      b.onclick = () => { try { audioInit(); sfx.click(); } catch (e) {} tourMode = "free"; enterFree(sp); };
      wrap.appendChild(b);
    });
  }
  $("step0").hidden = true; $("step1").hidden = true; $("stepLoc").hidden = false; $("start").hidden = false;
  if (!locShotsCache) setTimeout(() => {   // render after the card is on screen
    locShotsCache = locShots();
    wrap.querySelectorAll(".vc").forEach(b => { const u = locShotsCache[b.dataset.loc], ph = b.querySelector(".ph"), ld = ph.querySelector(".ld"); if (ld) ld.remove(); if (u) { const im = new Image(); im.alt = ""; im.src = u; ph.prepend(im); } });
  }, 60);
}
function modeShots() {   // render a small picture for each way of touring from the 3D scene itself
  const out = {}, W = 480, H = 360;
  let rt; try { rt = new THREE.WebGLRenderTarget(W, H); } catch (e) { return out; }
  const pc = new THREE.PerspectiveCamera(42, W / H, .3, 9000), px = new Uint8Array(W * H * 4), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d"), img = cx.createImageData(W, H), temp = [];
  const person = (type, x, z, h, pose) => { const c = makeCharacter(type); c.group.position.copy(V3(x, 0, z)); c.group.rotation.y = -h; scene.add(c.group); temp.push(c.group);
    if (pose === "bike") { addBike(c); const p = c.parts; p.lLeg.rotation.x = p.rLeg.rotation.x = 1.05; p.lArm.rotation.x = p.rArm.rotation.x = 1.2; }
    if (pose === "walk") { const p = c.parts; p.lLeg.rotation.x = .45; p.rLeg.rotation.x = -.45; p.lArm.rotation.x = -.4; p.rArm.rotation.x = .4; } return c; };
  const shot = (pos, look, sh = 60) => {
    pc.position.copy(V3(...pos)); pc.lookAt(V3(...look)); pc.updateMatrixWorld();
    sun.target.position.copy(V3(look[0], 0, look[2])); sun.position.copy(sun.target.position).add(new THREE.Vector3(SUN[0], SUN[1], -SUN[2]).multiplyScalar(220));
    sun.shadow.camera.left = sun.shadow.camera.bottom = -sh; sun.shadow.camera.right = sun.shadow.camera.top = sh; sun.shadow.camera.updateProjectionMatrix();
    renderer.setRenderTarget(rt); renderer.render(scene, pc); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null);
    for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    cx.putImageData(img, 0, 0); return cv.toDataURL("image/jpeg", .86);
  };
  try {
    parkCar("office");
    const hf = Math.atan2(car.fwd[0], car.fwd[1]), bx = -Math.sin(hf), bz = -Math.cos(hf), rx = Math.cos(hf), rz = -Math.sin(hf);
    out.car = shot([car.x + bx * 7 - rx * 4.5, 2.6, car.z + bz * 7 - rz * 4.5], [car.x + bx * -3, .9, car.z + bz * -3], 30);
    const k1 = person("khach", -3, 30, Math.PI, "bike"), k2 = person("can-bo-nu", -3.6, 34.5, Math.PI, "bike");
    out.bike = shot([2.5, 1.7, 23], [-3.2, 1, 33], 25);
    temp.forEach(g => scene.remove(g)); temp.length = 0;
    const w = FOCUS[2].spawn; person("khach-nu-vest", w[0], w[1], Math.PI * .5, "walk"); person("can-bo", w[0] - 1.4, w[1] + 1.1, Math.PI * .5, "walk");
    out.walk = shot([w[0] + 7.5, 2.1, w[1] + 2.2], [w[0] - 4, 1.3, w[1] - 1.5], 30);
    temp.forEach(g => scene.remove(g)); temp.length = 0;
    out.free = shot([110, 150, 150], [-60, 0, -60], 200);
  } catch (e) { renderer.setRenderTarget(null); temp.forEach(g => scene.remove(g)); }
  sun.shadow.camera.left = sun.shadow.camera.bottom = -75; sun.shadow.camera.right = sun.shadow.camera.top = 75; sun.shadow.camera.updateProjectionMatrix();
  rt.dispose(); return out;
}
function setBikes(on) {
  for (const c of [player.char].concat(followers.map(f => f.c))) {
    if (on && !c.bike) addBike(c);
    if (!on && c.bike) { c.group.remove(c.bike.g); c.bike = null; for (const o of c.group.children) { o.position.y += .03; o.position.z -= .12; } }
  }
}
function switchMode(id) {
  $("start").hidden = true;
  if (id === tourMode) return;
  if (id === "free") {
    tourMode = "free"; mode = "free"; player.path = null; player.queue = []; targetRing.visible = false;
    player.char.group.visible = false; followers.forEach(f => f.c.group.visible = false); $("btnSwap").hidden = true;
    camDist = Math.max(camDist, 60); camPitch = Math.max(camPitch, .6); $("help").innerHTML = FREE_HELP; $("help").classList.remove("hide");
    say("Chế độ tự khám phá: kéo để xoay góc nhìn, chạm hoặc bấm vào nơi muốn xem.", 4500); return;
  }
  if (!pendingGroup.length) {   // came in through free exploring: pick characters first, then start where the camera is
    tourMode = id; $("modeEb").textContent = TOUR_MODES.find(m => m.id === id).title; $("start").hidden = false; $("step0").hidden = true; $("step1").hidden = false; return;
  }
  const from = tourMode; tourMode = id;
  if (from === "free") {
    const sp = nearestFree(player.x, player.z) || [player.x, player.z]; player.x = sp[0]; player.z = sp[1];
    player.char.group.visible = true; regroup(); $("btnSwap").hidden = !followers.length; mode = "play"; camDist = CAM_DIST; camPitch = CAM_PITCH; $("help").innerHTML = helpDefault;
  }
  setBikes(id === "bike");
  if (id === "car") {   // the company car comes to the nearest point of the road
    if (Math.hypot(car.x - player.x, car.z - player.z) > 40) { setCarPos(clamp(routeS(player.x, player.z), 3, CAR_LEN - 3), PULL_LANE, 1); car.heading = Math.atan2(car.fwd[0], car.fwd[1]); car.at = "mid"; car.v = 0; placeCar(); }
    const d = carDoor(); player.queue = []; walkTo(d[0], d[1], true);
    say("Xe ô tô đang đỗ bên đường. Đi tới xe rồi chọn nơi muốn đến.", 5000);
  } else say(id === "bike" ? "Cả đoàn đã lên xe máy. Lái bằng phím mũi tên hoặc bấm vào nơi muốn tới." : "Cả đoàn xuống đi bộ tham quan.", 4500);
}
let pendingName = "", pendingGroup = [], focusNow = FOCUS[0];
function startTour() {
  sfx.click();
  const keep = inGame ? [player.x, player.z] : null;
  const used = new Set();
  pendingGroup = picked.map(id => {
    let name = (typedNames[id] || "").trim().split(/\s+/).filter(Boolean).slice(-2).join(" ");
    if (!name) { name = chDef(id).label; }
    while (used.has(name)) name += " 2"; used.add(name);
    return { id, name };
  });
  pendingName = pendingGroup[0].name; chosen = pendingGroup[0].id;
  try { localStorage.setItem("ccr3d", JSON.stringify({ group: picked.map(id => ({ id, name: typedNames[id] || "" })) })); } catch (e) {}
  enter(tourMode, keep);
}
function enter(m, keep) {   // m: car | bike | walk — everyone starts at the office (or where the free camera is)
  const f = FOCUS[0], name = pendingName;
  focusNow = f;
  spawnPlayer(chosen, name);
  spawnFollowers(pendingGroup.slice(1));
  if (m === "bike") { addBike(player.char); followers.forEach(fl => addBike(fl.c)); }
  player.x = f.spawn[0]; player.z = f.spawn[1]; player.heading = f.heading; player.path = null; player.queue = []; camYaw = f.heading; camPitch = CAM_PITCH; camDist = CAM_DIST;
  parkCar("office");
  if (keep) {   // joining from free exploring: start on the spot, no fly-in
    const sp = nearestFree(keep[0], keep[1]) || keep; player.x = sp[0]; player.z = sp[1]; regroup(); $("start").hidden = true;
    mode = "play"; $("help").innerHTML = helpDefault; $("btnSwap").hidden = !followers.length; camDist = CAM_DIST; camPitch = CAM_PITCH;
    if (m === "car") { setCarPos(clamp(routeS(player.x, player.z), 3, CAR_LEN - 3), PULL_LANE, 1); car.heading = Math.atan2(car.fwd[0], car.fwd[1]); car.at = "mid"; placeCar(); const d = carDoor(); walkTo(d[0], d[1], true); }
    return;
  }
  if (m === "car") {   // board at the office and drive along Nguyễn Trọng Kỷ, through the gate, to the wharf
    const d = carDoor(); player.x = d[0]; player.z = d[1]; player.heading = car.heading; camYaw = car.heading;
    player.queue = [{ ride: "wharf" }, { walk: FOCUS[2].spawn }];
  }
  regroup();
  $("start").hidden = true; flyTo();
}
function enterFree(sp) {   // no avatar: orbit the camera, click to glide anywhere; sp = chosen start point (v93)
  tourMode = "free"; followers.forEach(fl => { scene.remove(fl.c.group); fl.tag.remove(); }); followers.length = 0; $("btnSwap").hidden = true;
  if (player.char) player.char.group.visible = false; player.name = "";
  const f = FOCUS[0]; player.x = f.spawn[0]; player.z = f.spawn[1]; player.path = null; player.queue = [];
  camYaw = f.heading; camPitch = .62; camDist = 90; parkCar("office");
  if (sp) { player.x = sp.t[0]; player.z = sp.t[1]; camYaw = spYaw(sp); camPitch = sp.p; camDist = sp.d; }
  $("help").innerHTML = FREE_HELP;
  $("start").hidden = true; flyTo();
}
function flyTo() {
  const from = camera.position.clone(), fromLook = new THREE.Vector3(0, 0, 0).copy(introLook), t0 = performance.now(), D = reduceMotion ? 1 : 2600;
  mode = "fly"; camH = 0;
  flyIn = { from, fromLook, t0, D };
}
let flyIn = null;
const introLook = new THREE.Vector3();

/* ---------- main ---------- */
function frame() {
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
  if (!$("start").hidden && (frame.wn = (frame.wn || 0) + 1) > 30 && frame.wn % 10) { requestAnimationFrame(frame); return; }   // (v259) the welcome / start-point screen covers the 3D view: draw 1 frame in 10
  if (MAP3D.on) { drawMap2D(); requestAnimationFrame(frame); return; }   // (v183) the 2D map is open: the 3D view does not draw at all
  for (let i = 0; i < anim.length; i++) { try { anim[i](t, dt); } catch (e) { console.error("anim", e); anim.splice(i--, 1); } }   // (v259) one broken animation must not stop the whole tour
  updatePuffs(dt); updateSound(t);
  if (mode === "intro") {
    const a = t * .035, C = [-40, -380];
    camera.position.copy(V3(C[0] + Math.sin(a) * 760, 420, C[1] + Math.cos(a) * 760));
    introLook.copy(V3(C[0], 0, C[1])); camera.lookAt(introLook);
    sun.target.position.copy(introLook);
  } else {
    if (mode === "play") updatePlayer(dt);
    else if (mode === "free") updateFree(dt);
    else if (mode === "ride") updateRide(dt);
    else animateChar(player.char, 0, dt), player.char.group.position.set(player.x, 0, -player.z), player.char.group.rotation.y = -player.heading;
    updateFollowers(dt);
    if (mode === "fly") {
      const k = Math.min(1, (performance.now() - flyIn.t0) / flyIn.D), e = 1 - Math.pow(1 - k, 3);
      const [ox, oy, oz] = camOffset(), endPos = new THREE.Vector3(player.x + ox, 1.5 + oy, -player.z + oz), endLook = V3(player.x, 1.5, player.z);
      const mid = flyIn.from.clone().lerp(endPos, e); mid.y += Math.sin(e * Math.PI) * 20;
      camera.position.copy(mid); camera.lookAt(flyIn.fromLook.clone().lerp(endLook, e));
      if (k >= 1) {
        mode = tourMode === "free" ? "free" : "play"; inGame = true; document.body.classList.remove("intro"); setTimeout(() => $("help").classList.add("hide"), 25000); $("help").classList.add("hide"); setTimeout(() => $("help").classList.remove("hide"), 7500);
        const zn = zoneAt(player.x, player.z); seenZones.add(zn.id); setZone(zn);
        if (tourMode === "free") say(isTouch ? "Chào mừng đến với Cảng Cam Ranh. Vuốt để xoay góc nhìn, chạm vào nơi muốn xem để bay tới đó." : "Chào mừng đến với Cảng Cam Ranh. Kéo chuột để xoay góc nhìn, bấm vào nơi muốn xem để bay tới đó.", 6000); else say(followers.length ? `Chào ${[player.name].concat(followers.map(f => f.name)).join(", ")}! Chào mừng đoàn đến với Cảng Cam Ranh.` : chDef(chosen).greet(player.name), 5500);
        if (player.queue && player.queue.length) setTimeout(nextStep, 1800);
      }
    } else updateCamera(dt);
    const p = V3(player.x, 0, player.z);
    sun.target.position.copy(p);
    if ((mode === "play" || mode === "ride" || mode === "free") && (frame.n = (frame.n || 0) + 1) % 10 === 0) { setZone(zoneAt(player.x, player.z)); updateAct(); }
  }
  scene.fog.near = mode === "intro" || mode === "fly" ? 1200 : 420; scene.fog.far = mode === "intro" || mode === "fly" ? 6000 : 4200;
  sun.position.copy(sun.target.position).add(new THREE.Vector3(SUN[0], SUN[1], -SUN[2]).multiplyScalar(220));
  if (targetRing.visible) { const s = 1 + .15 * Math.sin(t * 6); targetRing.scale.set(s, s, s); }
  if (!MAP3D.on) { DCULL.run(); if ((frame.cd = (frame.cd || 0) + 1) % 3 === 0) cullDetail(false); }
  if (isTouch) { renderer.shadowMap.autoUpdate = false; if ((frame.sh = (frame.sh || 0) + 1) % 2) renderer.shadowMap.needsUpdate = true; }   // (v189) phones: redraw the shadow map every other frame
  renderer.render(scene, camera);
  // (v110) adaptive resolution: on a slow device drop the pixel ratio step by step (down to 0.75), raise it again when there is headroom
  { const A = frame.ad || (frame.ad = { acc: 0, n: 0, pr: renderer.getPixelRatio(), max: renderer.getPixelRatio() }); A.acc += clock.getDelta ? dt : 0; A.n++;
    if (A.n >= 90) { const ms = A.acc / A.n * 1000; let pr = A.pr; if (ms > 40 && pr > .75) pr = Math.max(.75, pr - .25); else if (ms < 20 && pr < A.max) pr = Math.min(A.max, pr + .25);
      if (pr !== A.pr) { A.pr = pr; renderer.setPixelRatio(pr); const r = $("app").getBoundingClientRect(); renderer.setSize(r.width, r.height, false); } A.acc = 0; A.n = 0; } }
  if (!MAP3D.on) { if (mode === "play" || mode === "ride" || mode === "free") drawMini(); updateTags(); }
  requestAnimationFrame(frame);
}


/* ---------- (v189) distance culling of small live parts ----------
   After merging, most draw calls left are small moving parts (wheels, mirrors, heads, crane gear) of vehicles and people all over the port:
   at the gate view ~3 800 of them were more than 400 m away and less than a pixel on screen. Each one whose on-screen radius is under
   ~1 px (1.4 px on phones) is moved to layer 1, which the camera does not draw. Its own visible flag is untouched, so the animations keep full control. */
const DCULL = { list: null, f: 0, px: isTouch ? 1.4 : 1.0,
  rebuild() { const L = []; scene.traverse(o => { if (!o.isMesh || !o.frustumCulled || o.isInstancedMesh || o.userData.merged || !o.geometry) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere || g.boundingSphere.radius > 12) return; L.push(o); }); this.list = L; },
  off() { if (this.list) for (const o of this.list) o.layers.mask = 1; },
  run() { if (!this.list || (this.f++ % 240) === 0) this.rebuild(); if (this.f % 2) return;
    const H = renderer.domElement.clientHeight || 600, foc = H / (2 * Math.tan(camera.fov * Math.PI / 360)) / this.px, cp = camera.position, v = DCULL.v || (DCULL.v = new THREE.Vector3());
    for (const o of this.list) { const e = o.matrixWorld.elements, bs = o.geometry.boundingSphere; if (!bs) continue;
      const sc = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10]));
      v.copy(bs.center).applyMatrix4(o.matrixWorld); const d = v.distanceTo(cp), rr = bs.radius * sc, far = d > 60 && (d > rr * foc || (rr < 1.6 && d > DETAIL_FAR + 40) || (rr < .5 && d > DETAIL_FAR * .6));   // (v224) small parts also go beyond a distance
      o.layers.mask = far ? 2 : 1; } } };

/* ---------- (v110) performance: merge every static mesh into a few big meshes per material and 150 m cell ----------
   The scene is built from ~13 000 small meshes (one per box), which meant up to ~7 000 draw calls a frame. Before the tour starts
   we run all animations for 20 simulated seconds, note every mesh that moves, turns, appears or disappears (or sits under an
   object marked userData.dyn), and merge the rest by material + shadow flags + map cell. Same look, a fraction of the draw calls. */
/* (v224) distance culling for small merged parts: hidden beyond DETAIL_FAR (closer on phones); the map snapshot shows them all */
const DETAIL = [], DETAIL_FAR = isTouch ? 170 : 260;
function cullDetail(all) {
  const cp = camera.position, f2 = DETAIL_FAR * DETAIL_FAR;
  for (const m of DETAIL) { const sp = m.geometry.boundingSphere; if (!sp) continue; const c = sp.center; let dx, dy, dz;
    if (m.userData.merged) { dx = c.x - cp.x; dy = c.y - cp.y; dz = c.z - cp.z; } else { const e = m.matrixWorld.elements; dx = e[12] - cp.x; dy = e[13] - cp.y; dz = e[14] - cp.z; }
    const r = DETAIL_FAR + sp.radius; m.visible = all || dx * dx + dy * dy + dz * dz < r * r; }
  for (const L of TREE_LOD) { L.w.copy(L.bs).applyMatrix4(L.near.matrixWorld); const nearOn = all || cp.distanceTo(L.w.center) - L.w.radius < TREE_LOD_D; L.near.visible = nearOn; L.far.visible = !nearOn; }
}
/* (v224) big instanced sets (trees, rocks, rafts, tyres...) were drawn whole (frustumCulled off) in every view and in the shadow pass.
   Static ones are split into 80 m chunks that share the geometry buffers but carry their own bounds, so each chunk is culled on its own;
   chunks of small things also join the distance culling. */
const TREE_LOD = [], TREE_LOD_D = isTouch ? 140 : 220;
function addLod(near, lg, bs) {   // a far twin of an instanced tree chunk: same instances, sparse geometry; cullDetail picks one of the two
  const proxy = new THREE.BufferGeometry(); for (const k in lg.attributes) proxy.setAttribute(k, lg.attributes[k]); proxy.boundingSphere = bs;
  const far = new THREE.InstancedMesh(proxy, near.material, near.count); far.instanceMatrix = near.instanceMatrix; if (near.instanceColor) far.instanceColor = near.instanceColor;
  far.castShadow = false; far.receiveShadow = near.receiveShadow; far.matrixAutoUpdate = false; far.matrix.copy(near.matrix); far.matrixWorld.copy(near.matrixWorld); far.visible = false;
  near.parent.add(far); TREE_LOD.push({ near, far, bs, w: new THREE.Sphere() });
}
function chunkInstanced(meshes, iVer, vis, dynUp) {
  const CH = 170, M = new THREE.Matrix4(), W = new THREE.Matrix4(), p = new THREE.Vector3(), col = new THREE.Color(); let made = 0, gone = 0;
  for (const im of meshes) {
    if (!im.isInstancedMesh || im.frustumCulled || !vis(im) || dynUp(im) || im.count < 1) continue;
    const v0 = iVer.get(im); if (!v0 || v0[0] !== im.instanceMatrix.version || v0[1] !== im.count) continue;   // animated sets stay as they are
    const g = im.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const gr = g.boundingSphere.radius;
    im.updateMatrixWorld(true); const cells = new Map();
    for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); W.multiplyMatrices(im.matrixWorld, M); p.setFromMatrixPosition(W);
      const k = Math.floor(p.x / CH) + "," + Math.floor(p.z / CH); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(i); }
    if (cells.size < 2 || im.count < 40) {   // one chunk: keep the mesh, give it bounds of its own (on a proxy, the geometry may be shared)
      const box = new THREE.Box3(), sc = new THREE.Vector3(); let rmax = 0;
      for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); p.setFromMatrixPosition(M); box.expandByPoint(p); sc.setFromMatrixScale(M); rmax = Math.max(rmax, gr * Math.max(sc.x, sc.y, sc.z)); }
      const proxy = new THREE.BufferGeometry(); for (const k in g.attributes) proxy.setAttribute(k, g.attributes[k]); if (g.index) proxy.setIndex(g.index); proxy.groups = g.groups;
      const bs = new THREE.Sphere(); box.getBoundingSphere(bs); bs.radius += rmax + g.boundingSphere.center.length() * 2; proxy.boundingSphere = bs;
      im.geometry = proxy; im.frustumCulled = true; made++; if (im.userData.lodGeo) addLod(im, im.userData.lodGeo, bs); continue; }
    for (const list of cells.values()) {
      const proxy = new THREE.BufferGeometry(); for (const k in g.attributes) proxy.setAttribute(k, g.attributes[k]); if (g.index) proxy.setIndex(g.index); proxy.groups = g.groups;
      const cm = new THREE.InstancedMesh(proxy, im.material, list.length), box = new THREE.Box3(), sc = new THREE.Vector3(); let rmax = 0;
      list.forEach((i, j) => { im.getMatrixAt(i, M); W.multiplyMatrices(im.matrixWorld, M); cm.setMatrixAt(j, W); p.setFromMatrixPosition(W); box.expandByPoint(p);
        sc.setFromMatrixScale(W); rmax = Math.max(rmax, gr * Math.max(sc.x, sc.y, sc.z) + p.distanceTo(new THREE.Vector3().setFromMatrixPosition(W).setY(p.y)));
        if (im.instanceColor) { im.getColorAt(i, col); cm.setColorAt(j, col); } });
      const bs = new THREE.Sphere(); box.getBoundingSphere(bs); bs.radius += rmax + Math.abs(g.boundingSphere.center.length()) * 2; proxy.boundingSphere = bs;
      cm.castShadow = im.castShadow; cm.receiveShadow = im.receiveShadow; cm.customDepthMaterial = im.customDepthMaterial; cm.renderOrder = im.renderOrder;
      cm.matrixAutoUpdate = false; cm.updateMatrix(); scene.add(cm); made++;
      if (im.userData.lodGeo) addLod(cm, im.userData.lodGeo, bs);
      if (gr < 3) { cm.userData.merged = true; DETAIL.push(cm); }   // small things: hidden with the other small parts when far
    }
    im.parent.remove(im); gone++;
  }
  PERF("[perf] instanced sets split: " + gone + " -> " + made + " chunks");
}
function mergeStatic() { for (const _ of mergeStaticSteps()); }   // (v235) synchronous form
function* mergeStaticSteps() {   // yields progress 0..1 so the loading screen keeps moving
  const t0 = performance.now();
  scene.updateMatrixWorld(true);
  const meshes = []; scene.traverse(o => { if (o.isMesh) meshes.push(o); });
  const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const snap = new Map(); for (const m of meshes) snap.set(m, [m.matrixWorld.elements.slice(), vis(m)]);
  const topSnap = new Map(); for (const o of scene.children) topSnap.set(o, o.matrixWorld.elements.slice());
  const iVer = new Map(); for (const m of meshes) if (m.isInstancedMesh) iVer.set(m, [m.instanceMatrix.version, m.count]);
  const tSave = player.x, zSave = player.z;
  let t = 0; for (let k = 0; k < 450; k++) { t += .1; for (const f of anim) { try { f(t, .1); } catch (e) {} } if (k % 30 === 29) yield .03 + .4 * k / 450; }
  player.x = tSave; player.z = zSave;
  scene.updateMatrixWorld(true);
  const dynUp = o => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.dyn) return true; return false; };
  const matRep = new Map(), hx = c => c ? c.getHexString() : "-", tu = t => t ? t.uuid : "-";
  const matKey = M => (M.isMeshLambertMaterial || M.isMeshPhongMaterial || M.isMeshStandardMaterial) && !M.userData.dyn
    ? [M.type, hx(M.color), hx(M.emissive), M.emissiveIntensity, tu(M.map), tu(M.emissiveMap), M.side, M.polygonOffset, M.polygonOffsetFactor, M.vertexColors, M.flatShading, M.alphaTest, M.fog, M.shininess, hx(M.specular), M.opacity].join("/")
    : M.uuid;
  const R_ = { moved: 0, dyn: 0, arr: 0, tr: 0, fc: 0, obr: 0, single: 0 }; window.R_ = R_; const CELL = 150, buckets = new Map(), def = THREE.Object3D.prototype.onBeforeRender;
  // (v138) a vehicle is one piece: if any part of a small top-level group (truck, excavator, car) moved during the run, keep the whole group live,
  // otherwise a truck that happened to stand still while some part moved would leave merged pieces behind when it drives off
  const topOf = o => { while (o.parent && o.parent !== scene) o = o.parent; return o; }, topN = new Map(), topMoved = new Set();
  const movedOf = m => { const [a, v0] = snap.get(m), b = m.matrixWorld.elements; if (v0 !== vis(m) || !v0) return true; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return true; return false; };
  for (const m of meshes) { const tp = topOf(m); topN.set(tp, (topN.get(tp) || 0) + 1); }
  const topWent = tp => { const a = topSnap.get(tp); if (!a) return true; const b = tp.matrixWorld.elements; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return true; return false; };
  for (const m of meshes) { const tp = topOf(m); if (tp !== m && !topMoved.has(tp) && topN.get(tp) < 400 && topWent(tp)) topMoved.add(tp); }   // the whole vehicle drove somewhere
  for (const m of meshes) {
    const [a, v0] = snap.get(m), b = m.matrixWorld.elements; let moved = v0 !== vis(m) || !v0 || topMoved.has(topOf(m));
    for (let i = 0; i < 16 && !moved; i++) if (Math.abs(a[i] - b[i]) > 1e-6) moved = true;
    if (moved) R_.moved++; else if (dynUp(m)) R_.dyn++; else if (Array.isArray(m.material)) R_.arr++; else if (m.material.transparent) R_.tr++; else if (!m.frustumCulled) R_.fc++; else if (m.onBeforeRender !== def) R_.obr++;
    if (moved || dynUp(m) || m.isInstancedMesh || m.isSkinnedMesh || Array.isArray(m.material) || m.material.transparent || m.renderOrder || !m.frustumCulled || m.onBeforeRender !== def || m.morphTargetInfluences) continue;
    const g = m.geometry; if (!g || !g.isBufferGeometry || !g.attributes.position || !g.attributes.normal || (g.morphAttributes && g.morphAttributes.position)) continue;
    const hasUV = !!g.attributes.uv, hasC = !!g.attributes.color;
    // (v224) small parts (bolts, tyres, bags, sign trims, people...) go into separate "detail" buckets (50 m cells) that are hidden beyond a distance
    if (!g.boundingSphere) g.computeBoundingSphere(); const sc = Math.cbrt(Math.abs(m.matrixWorld.determinant())) || 1, det = g.boundingSphere.radius * sc < 1.6 ? 1 : 0;
    const e = b, CL = det ? 50 : CELL, cx = Math.floor(e[12] / CL), cz = Math.floor(e[14] / CL);
    const mk = matKey(m.material); if (!matRep.has(mk)) matRep.set(mk, m.material); const key = mk + "|" + (+m.castShadow) + (+m.receiveShadow) + "|" + (+hasUV) + (+hasC) + "|" + cx + "," + cz + "|" + det;
    let bk = buckets.get(key); if (!bk) buckets.set(key, bk = { mat: matRep.get(mk), cast: m.castShadow, recv: m.receiveShadow, uv: hasUV, col: hasC, det, list: [] });
    bk.list.push(m);
  }
  yield .48; chunkInstanced(meshes, iVer, vis, dynUp); yield .55;
  let merged = 0, made = 0; const nm = new THREE.Matrix3(); const nB = buckets.size; let iB = 0;
  for (const bk of buckets.values()) {
    if (++iB % 25 === 0) yield .55 + .43 * iB / nB;
    if (bk.list.length < 2) { R_.single++; continue; }
    let nv = 0, ni = 0; for (const m of bk.list) { const g = m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = bk.uv ? new Float32Array(nv * 2) : null, C = bk.col ? new Float32Array(nv * 3) : null;
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0; const v = new THREE.Vector3();
    for (const m of bk.list) { const g = m.geometry, pa = g.attributes.position, na = g.attributes.normal, mw = m.matrixWorld; nm.getNormalMatrix(mw); const flip = mw.determinant() < 0;
      for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(mw); P[(vo + i) * 3] = v.x; P[(vo + i) * 3 + 1] = v.y; P[(vo + i) * 3 + 2] = v.z;
        v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); N[(vo + i) * 3] = v.x; N[(vo + i) * 3 + 1] = v.y; N[(vo + i) * 3 + 2] = v.z;
        if (U) { const ua = g.attributes.uv; U[(vo + i) * 2] = ua.getX(i); U[(vo + i) * 2 + 1] = ua.getY(i); }
        if (C) { const ca = g.attributes.color; C[(vo + i) * 3] = ca.getX(i); C[(vo + i) * 3 + 1] = ca.getY(i); C[(vo + i) * 3 + 2] = ca.getZ(i); } }
      const cnt = g.index ? g.index.count : pa.count;
      for (let i = 0; i < cnt; i += 3) { const i0 = g.index ? g.index.getX(i) : i, i1 = g.index ? g.index.getX(i + 1) : i + 1, i2 = g.index ? g.index.getX(i + 2) : i + 2;
        I[io++] = vo + i0; if (flip) { I[io++] = vo + i2; I[io++] = vo + i1; } else { I[io++] = vo + i1; I[io++] = vo + i2; } }
      vo += pa.count; m.parent.remove(m); merged++; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    if (U) geo.setAttribute("uv", new THREE.BufferAttribute(U, 2)); if (C) geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); geo.setIndex(new THREE.BufferAttribute(I, 1));
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    const mm = new THREE.Mesh(geo, bk.mat); mm.castShadow = bk.cast; mm.receiveShadow = bk.recv; mm.userData.merged = true; mm.matrixAutoUpdate = false; mm.updateMatrix(); scene.add(mm); made++;
    if (bk.det) DETAIL.push(mm);
  }
  for (const bk of buckets.values()) if (bk.det && bk.list.length === 1) DETAIL.push(bk.list[0]);
  // (v224) free the GPU/CPU copies of geometries that only the merged-away meshes used
  { const used = new Set(); scene.traverse(o => { if (o.geometry) used.add(o.geometry); }); let fr = 0;
    for (const bk of buckets.values()) if (bk.list.length >= 2) for (const m of bk.list) if (!used.has(m.geometry)) { m.geometry.dispose(); used.add(m.geometry); fr++; }
    PERF("[perf] freed " + fr + " geometries, detail parts " + DETAIL.length); }
  PERF("[perf] "+JSON.stringify(R_)+` mats=${new Set(meshes.map(m=>m.material)).size}`); PERF(`[perf] merged ${merged} of ${meshes.length} meshes into ${made} in ${(performance.now() - t0) | 0} ms`);
}
const PERF = (...a) => { if (/[?&]perf\b/.test(location.search)) console.log(...a); };   // (v259) build figures only with ?perf in the address
/* (v260, ledat) phones: a finger held on the 3D view moved the browser page as well (page bounce, pull to refresh, hold menu, magnifier, in-app
   browsers that ignore touch-action). The page keeps every touch for itself, except in lists that really scroll and in text fields. */
function lockPage() {
  const TEXT = "input, textarea, select", opt = { passive: false, capture: true };
  const scrolls = t => { for (let n = t; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n);
    if (/auto|scroll/.test(c.overflowY) && n.scrollHeight > n.clientHeight + 1 || /auto|scroll/.test(c.overflowX) && n.scrollWidth > n.clientWidth + 1) return true; } return false; };
  const el = e => e.target && e.target.closest ? e.target : null;
  let free = false;   // the touch began in a scrolling list
  addEventListener("touchstart", e => { const t = el(e); free = !!t && (!!t.closest(TEXT) || scrolls(t));
    if (t && t.closest("#gl, .joy, .m2c") && e.cancelable) e.preventDefault(); }, opt);   // pointer events still arrive; no magnifier, no hold menu
  addEventListener("touchmove", e => { if ((!free || e.touches.length > 1) && e.cancelable) e.preventDefault(); }, opt);
  for (const n of ["gesturestart", "gesturechange"]) addEventListener(n, e => e.preventDefault(), opt);   // iOS page zoom
  addEventListener("contextmenu", e => { const t = el(e); if (isTouch && !(t && t.closest(TEXT))) e.preventDefault(); }, opt);
  addEventListener("dragstart", e => e.preventDefault(), opt);
  if (isTouch) addEventListener("scroll", () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); }, { passive: true });
}
function init() {
  lockPage();
  if (typeof THREE === "undefined") return fail("Không tải được thư viện 3D. Kiểm tra kết nối mạng rồi tải lại trang.");
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $("gl"), antialias: !isTouch, powerPreference: "high-performance" });
  } catch (e) { return fail("Trình duyệt hoặc máy này không hỗ trợ WebGL nên không hiển thị được mô hình 3D."); }
  /* (v259) phones may take the graphics memory back (long pause, many tabs): say so and offer a reload instead of a frozen picture */
  $("gl").addEventListener("webglcontextlost", e => { e.preventDefault(); if ($("glLost")) return; const o = document.createElement("div"); o.id = "glLost";
    o.innerHTML = '<div><p>Trình duyệt vừa tạm ngắt phần hiển thị 3D để giải phóng bộ nhớ.</p><button type="button">Tải lại trang</button></div>';
    o.querySelector("button").onclick = () => location.reload(); $("app").appendChild(o); });
  $("gl").addEventListener("webglcontextrestored", () => { const o = $("glLost"); if (o) o.remove(); });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isTouch ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = isTouch ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  camera = new THREE.PerspectiveCamera(55, 1, .3, 9000);
  const resize = () => { const r = $("app").getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); };
  addEventListener("resize", resize); resize();
  /* (v235, ledat) the port is built step by step so the loading screen can show real progress (%) between steps */
  const STEPS = [
    [12, () => { buildScene(); }],
    [4, () => { buildOffice(); }],
    [2, () => { buildOfficeRear(); }],
    [2, () => { buildFuelStation(); }],
    [1, () => { buildPort(); }],
    [1, () => { buildICD(); }],
    [1, () => { buildBay(); }],
    [3, () => { buildWharf(); }],
    [1, () => { buildFishingBoats(); }],
    [1, () => { buildRoadSigns(); }],
    [1, () => { buildKiemNgu(); }],
    [1, () => { buildKiemNguBase(); }],
    [1, () => { buildKiemNguTraffic(); }],
    [1, () => { buildNTKCars(); }],
    [1, () => { buildOfficeCars(); }],
    [1, () => { buildCRV79A(); }],
    [1, () => { buildRanger79C(); }],
    [1, () => { buildCamry79A(); }],
    [1, () => { buildTet2027(); }],
    [1, () => { buildVisitors(); }],
    [1, () => { buildMotoGlb(); }],
    [1, () => { buildDamGo(); }],
    [1, () => { buildTTKTArea(); }],
    [1, () => { buildMaiTin(); }],
    [1, () => { buildShops(); }],
    [1, () => { buildShopsAcross(); }],
    [1, () => { buildGateLot(); }],
    [1, () => { buildDacinco(); }],
    [1, () => { buildGateExitAndWash(); }],
    [1, () => { buildWeighbridge(); }],
    [1, () => { buildWeighbridge2(); }],
    [1, () => { buildWeighbridge3(); }],
    [1, () => { buildTetraYard(); }],
    [1, () => { buildVissai(); }],
    [1, () => { buildTramSac(); }],
    [1, () => { buildKhanhHung(); }],
    [1, () => { buildYardLoading(); }],
    [1, () => { buildChipShuttle(); }],
    [3, () => { buildStoneYard(); }],
    [1, () => { buildSouthWest(); }],
    [1, () => { buildGrid(); }],
    [4, () => { buildPlan(); }],
    [2, () => { targetRing = new THREE.Group();
      const rg = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x3fc7f0, transparent: true, opacity: .9, depthWrite: false }));
      const rg2 = new THREE.Mesh(new THREE.RingGeometry(.95, 1.05, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false }));
      rg.rotation.x = rg2.rotation.x = -Math.PI / 2; targetRing.add(rg, rg2); targetRing.visible = false; scene.add(targetRing);
      buildPOIs(); spawnNPCs(); setupInput(); setupVoice(); buildStart(); spawnPlayer(chosen, ""); }],
    [60, () => mergeStaticSteps()],   // a generator: runs over several ticks
    [10, () => { try { renderer.compile(scene, camera); } catch (e) {} }]   // shader programs built here, not on the first frame
  ];
  const total = STEPS.reduce((t, x) => t + x[0], 0); let done = 0, k = 0;
  const bar = $("loadBar"), pct = $("loadPct");
  const show = () => { const v = Math.min(100, Math.round(done / total * 100)); if (pct) pct.textContent = v + "%"; if (bar) bar.style.width = v + "%"; };
  let it = null, part = 0;
  const show2 = () => { const v = Math.min(100, Math.round((done + part) / total * 100)); if (pct) pct.textContent = v + "%"; if (bar) bar.style.width = v + "%"; };
  const next = () => {
    const t0 = performance.now();
    try { while (k < STEPS.length) {
        if (it) { let r; try { r = it.next(); } catch (e) { console.warn("load step", e); r = { done: true }; }
          if (!r.done) { part = STEPS[k][0] * r.value; if (performance.now() - t0 > 45) break; continue; }
          it = null; part = 0; done += STEPS[k][0]; k++; continue; }
        const ts = performance.now(), ret = STEPS[k][1](); (window.LOAD_T = window.LOAD_T || []).push(Math.round(performance.now() - ts));
        if (ret && typeof ret.next === "function") { it = ret; continue; }
        done += STEPS[k][0]; k++; if (performance.now() - t0 > 45) break; } }
    catch (e) { console.error(e); return fail("Lỗi khi dựng mô hình: " + (e && e.message || e)); }
    show2();
    if (k < STEPS.length) return setTimeout(next, 0);
    clock = new THREE.Clock();
    setTimeout(() => { $("loading").classList.add("done"); $("start").hidden = false; GLB_READY = true; requestAnimationFrame(frame); }, 250);
  };
  show(); setTimeout(next, 30);
}
/* (v117) page-drawn cursor (#cc): follows the mouse, blinks orange / blue; a hand over buttons and cards; hidden over text fields and for touch */
(function setupCursor() {
  const cc = document.getElementById("cc"); if (!cc || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const HAND = "button, a, label, select, [role=button], .vc, .zc, .ch, .pin, .poi, .xbtn, .back, .go, .tbtn, .mini";
  let x = -100, y = -100, raf = 0;
  const draw = () => { raf = 0; cc.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(draw);
    document.body.classList.add("cc"); const t = e.target;
    const txt = t && t.closest && t.closest("input, textarea"); cc.classList.toggle("off", !!txt);
    document.body.classList.toggle("cc-hand", !!(t && t.closest && t.closest(HAND))); }, { passive: true });
  addEventListener("pointerdown", e => { if (e.pointerType === "mouse") document.body.classList.add("cc-down"); }, { passive: true });
  addEventListener("pointerup", () => document.body.classList.remove("cc-down"), { passive: true });
  document.documentElement.addEventListener("mouseleave", () => cc.classList.add("off"));
  document.documentElement.addEventListener("mouseenter", () => cc.classList.remove("off"));
  // (v131) in full screen only the full-screen element is drawn: carry the cursor into it, and back out afterwards
  const host = () => { const f = document.fullscreenElement || document.webkitFullscreenElement; const p = f && f !== document.documentElement ? f : document.body; if (cc.parentNode !== p) p.appendChild(cc); cc.classList.remove("off"); };
  document.addEventListener("fullscreenchange", host); document.addEventListener("webkitfullscreenchange", host);
})();
init();
