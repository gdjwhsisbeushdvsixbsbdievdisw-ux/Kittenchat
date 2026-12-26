(function () {
  'use strict';

  var STORAGE_KEYS = {
    theme: 'sublime_theme',
    soundMuted: 'sublime_sound_muted',
    token: 'sublime_auth_token_v1',
    user: 'sublime_current_user_v1',
    users: 'sublime_users_dir_v1',
    chars: 'sublime_characters_v1',
    chats: 'sublime_chats_v1',
    memories: 'sublime_chat_memories_v1',
    likes: 'sublime_likes_v1',
    saves: 'sublime_saves_v1',
    follows: 'sublime_follows_v1',
    unlocked: 'sublime_unlocked_chars_v1',
    missions: 'sublime_missions_v1',
    txs: 'sublime_transactions_v1',
    notifications: 'sublime_notifications_v1',
    dms: 'sublime_dms_v1',
    groups: 'sublime_groups_v1',
    forum: 'sublime_forum_v1',
    couples: 'sublime_couples_v1',
    votedCouples: 'sublime_voted_couples_v1',
    reports: 'sublime_reports_v1',
    tickets: 'sublime_tickets_v1',
    codes: 'sublime_gift_codes_v1',
    diaries: 'sublime_diaries_v1',
    affection: 'sublime_affection_v1',
    inventory: 'sublime_inventory_v1',
    nsfw: 'sublime_show_nsfw_v1',
    annDismissed: 'sublime_ann_dismissed_v1',
    events: 'sublime_events_v1',
    claimedEvents: 'sublime_claimed_events_v1',
    hiddenEvents: 'sublime_hidden_events_v1',
    checkin: 'sublime_checkin_v1',
    personas: 'sublime_personas_v1',
    activePersonaId: 'sublime_active_persona_v1',
    xpBoostCharges: 'sublime_xp_boost_charges_v1',
    apiBase: 'sublime_api_base_v1',
    localAuth: 'sublime_local_auth_v1',
    pendingRefCode: 'sublime_pending_ref_v1',
    syncQueue: 'sublime_sync_queue_v1',
    conflicts: 'sublime_conflicts_v1',
    chatSpeed: 'sublime_chat_speed_v1',
    deviceOtpProofs: 'sublime_device_otp_proofs_v1'
  };

  var SHOP_CATALOG = [
    { id: 'vip-7d', category: 'vip', name: 'Gói VIP 7 Ngày', desc: 'Mở khóa nhân vật VIP trong 7 ngày, tặng kèm 120 Kim cương và ưu tiên mô-đun chat tiêu chuẩn.', priceCurrency: 'vnd', price: 29000, bonusGems: 120, durationDays: 7, grantTier: 'vip', badge: 'VIP Tiên phong' },
    { id: 'vip-30d', category: 'vip', name: 'Gói VIP 30 Ngày', desc: 'Trải nghiệm VIP đầy đủ 30 ngày, tặng kèm 360 Kim cương cùng huy hiệu nổi bật trên hồ sơ.', priceCurrency: 'vnd', price: 79000, bonusGems: 360, durationDays: 30, grantTier: 'vip', badge: 'VIP Thành viên' },
    { id: 'creator-pro', category: 'vip', name: 'Gói Creator Pro', desc: 'Nâng hạng VIP · Creator trong 30 ngày, tặng kèm 500 Kim cương và gắn huy hiệu Creator Pro.', priceCurrency: 'vnd', price: 149000, bonusGems: 500, durationDays: 30, grantTier: 'vip_creator', badge: 'Creator Pro' },
    { id: 'ex-c2g-1', category: 'exchange', name: 'Đổi 500 Xu → 25 Kim cương', desc: 'Quy đổi nhanh Xu kiếm được từ nhiệm vụ sang Kim cương.', priceCurrency: 'coins', price: 500, grantCurrency: 'gems', grantAmount: 25 },
    { id: 'ex-c2g-2', category: 'exchange', name: 'Đổi 1.000 Xu → 55 Kim cương', desc: 'Gói quy đổi ưu đãi thêm 5 Kim cương khi đổi số lượng lớn.', priceCurrency: 'coins', price: 1000, grantCurrency: 'gems', grantAmount: 55 },
    { id: 'ex-g2c-1', category: 'exchange', name: 'Đổi 20 Kim cương → 300 Xu', desc: 'Bổ sung nhanh Xu để mua quà tặng trong phòng chat AI.', priceCurrency: 'gems', price: 20, grantCurrency: 'coins', grantAmount: 300 },
    { id: 'ex-g2c-2', category: 'exchange', name: 'Đổi 50 Kim cương → 800 Xu', desc: 'Gói đổi Kim cương sang Xu tiết kiệm hơn.', priceCurrency: 'gems', price: 50, grantCurrency: 'coins', grantAmount: 800 },
    { id: 'it-gift-box', category: 'item', name: 'Hộp quà Bí ẩn', desc: 'Mở trong Túi đồ để nhận ngẫu nhiên Xu, Kim cương và +20 XP.', priceCurrency: 'coins', price: 100 },
    { id: 'it-coffee', category: 'item', name: 'Cà phê ấm', desc: 'Quà tặng thân thiện — dùng trong Túi đồ để tặng nhân vật (+20 thiện cảm).', priceCurrency: 'coins', price: 50 },
    { id: 'it-rose', category: 'item', name: 'Hoa hồng pha lê', desc: 'Món quà sang trọng — dùng trong Túi đồ để tặng nhân vật (+35 thiện cảm).', priceCurrency: 'coins', price: 80 },
    { id: 'it-xp-boost', category: 'item', name: 'Vé tăng tốc XP ×2', desc: 'Dùng trong Túi đồ để kích hoạt 10 lượt nhận XP nhân đôi ×2.', priceCurrency: 'gems', price: 60 },
    { id: 'it-frame-blue', category: 'item', name: 'Khung hồ sơ Xanh dương', desc: 'Phụ kiện trang trí tối giản cho hồ sơ cá nhân Sublime.', priceCurrency: 'gems', price: 120, badge: 'Khung Xanh dương' },
    { id: 'it-badge-art', category: 'item', name: 'Huy hiệu Sáng tạo', desc: 'Gắn thêm huy hiệu Sáng tạo vào bộ sưu tập cá nhân của bạn.', priceCurrency: 'coins', price: 200, badge: 'Nhà Sáng tạo' }
  ];

  var CHECKIN_REWARDS = [
    { day: 1, coins: 40, gems: 0, xp: 15, label: '40 Xu' },
    { day: 2, coins: 60, gems: 0, xp: 20, label: '60 Xu' },
    { day: 3, coins: 40, gems: 10, xp: 25, label: '10 KC' },
    { day: 4, coins: 100, gems: 0, xp: 30, label: '100 Xu' },
    { day: 5, coins: 60, gems: 15, xp: 35, label: '15 KC' },
    { day: 6, coins: 150, gems: 0, xp: 40, label: '150 Xu' },
    { day: 7, coins: 200, gems: 40, xp: 80, label: '40 KC + 200 Xu' }
  ];

  var MIN_LEVEL = 1;
  var MAX_LEVEL = 100;
  var STAFF_RANK = { none: 0, moderator: 1, admin: 2, super_admin: 3, owner: 4 };
  var STAFF_LABEL = {
    none: 'Thành viên',
    moderator: 'Moderator',
    admin: 'Admin',
    super_admin: 'Super Admin',
    owner: 'Owner'
  };
  var TIER_LABEL = { user: 'User', vip: 'VIP', creator: 'Creator', vip_creator: 'VIP · Creator' };

  var RUNTIME = (function () {
    var cfg = typeof window !== 'undefined' && window.__SUBLIME_RUNTIME__;
    if (cfg && typeof cfg === 'object') {
      return {
        hasBackend: Boolean(cfg.hasBackend),
        assetBase: typeof cfg.assetBase === 'string' && cfg.assetBase ? cfg.assetBase : './assets/images/',
        apiBase: typeof cfg.apiBase === 'string' ? cfg.apiBase.trim().replace(/\/+$/, '') : ''
      };
    }
    return {
      hasBackend: false,
      assetBase: './public/assets/images/',
      apiBase: ''
    };
  })();

  var ASSET_BASE = RUNTIME.assetBase.replace(/\/+$/, '') + '/';

  var ASSETS = {
    heroEvent: ASSET_BASE + 'hero_event_banner_1797736505888.jpg',
    elena: ASSET_BASE + 'char_elena_1797736506220.jpg',
    minh: ASSET_BASE + 'char_minh_1797736505957.jpg',
    sora: ASSET_BASE + 'char_sora_1797736506081.jpg',
    linh: ASSET_BASE + 'char_linh_1797736505227.jpg',
    coupleBanner: ASSET_BASE + 'couple_banner_1797736507526.jpg'
  };

  var GENRES = [
    'Tất cả',
    'Đời thường',
    'Khoa học viễn tưởng',
    'Kỳ ảo',
    'Lãng mạn',
    'Trinh thám',
    'Cố vấn học tập',
    'Nghệ thuật & Thiết kế'
  ];

  function getHtmlTemplate(key) {
    var tpl = document.getElementById('tpl-html-' + key);
    return tpl ? tpl.innerHTML.trim() : '';
  }

  var SEED_USERS = [
    {
      uid: 'owner-sublime',
      displayName: 'Nguyễn Minh Quân',
      email: 'owner@sublime.example',
      bio: 'Nhà sáng lập & kiến trúc sư hệ thống Sublime. Yêu thích nhân vật AI giàu chiều sâu.',
      avatarUrl: ASSETS.minh,
      bannerUrl: ASSETS.heroEvent,
      staffRole: 'owner',
      tier: 'vip_creator',
      creatorLevel: 'featured',
      followersCount: 4820,
      gems: 1250,
      coins: 3400,
      level: 28,
      xp: 16200,
      claimedLevelRewards: [1, 2, 3, 4, 5, 10, 15, 20, 25],
      isVerified: true,
      isBanned: false,
      joinedAt: '2025-02-10',
      badges: ['Nhà sáng lập', 'Creator Nổi bật']
    },
    {
      uid: 'creator-ha-my',
      displayName: 'Trần Hà My',
      email: 'hamy@sublime.example',
      bio: 'Tác giả chuyên dòng nhân vật HTML & cốt truyện thư viện, trinh thám.',
      avatarUrl: ASSETS.elena,
      bannerUrl: ASSETS.coupleBanner,
      staffRole: 'moderator',
      tier: 'vip_creator',
      creatorLevel: 'official',
      followersCount: 3150,
      gems: 540,
      coins: 1920,
      level: 21,
      xp: 9200,
      claimedLevelRewards: [1, 5, 10, 15, 20],
      isVerified: true,
      isBanned: false,
      joinedAt: '2025-05-18',
      badges: ['Moderator Tận tâm', 'Creator Chính thức']
    },
    {
      uid: 'creator-tuan-anh',
      displayName: 'Lê Tuấn Anh',
      email: 'tuananh@sublime.example',
      bio: 'Xây dựng nhân vật cố vấn học tập và khoa học viễn tưởng.',
      avatarUrl: ASSETS.sora,
      bannerUrl: ASSETS.heroEvent,
      staffRole: 'admin',
      tier: 'creator',
      creatorLevel: 'featured',
      followersCount: 2490,
      gems: 390,
      coins: 1120,
      level: 19,
      xp: 7500,
      claimedLevelRewards: [1, 5, 10, 15],
      isVerified: true,
      isBanned: false,
      joinedAt: '2025-04-02',
      badges: ['Admin Hệ thống']
    },
    {
      uid: 'user-thanh-ngan',
      displayName: 'Phạm Thanh Ngân',
      email: 'ngan@sublime.example',
      bio: 'Thích trò chuyện nhẹ nhàng buổi tối và sưu tầm truyện nhiều chương.',
      avatarUrl: ASSETS.linh,
      bannerUrl: ASSETS.coupleBanner,
      staffRole: 'none',
      tier: 'vip',
      creatorLevel: 'none',
      followersCount: 182,
      gems: 180,
      coins: 740,
      level: 9,
      xp: 1950,
      claimedLevelRewards: [1, 2, 3, 4, 5],
      isVerified: true,
      isBanned: false,
      joinedAt: '2026-01-14',
      badges: ['VIP Tiên phong']
    }
  ];

  function buildSeedCharacters() {
    return [
      {
        id: 'char-elena',
        authorId: 'creator-ha-my',
        authorName: 'Trần Hà My',
        name: 'Elena — Thủ thư Lưu trữ',
        shortDescription: 'Chuyên gia giải mã tài liệu cổ trong thư viện ngập nắng. Bình tĩnh, tinh tế và thích trao đổi sâu sắc.',
        greetings: [
          '*Khép nhẹ bìa sổ màu xanh navy và ngẩng lên mỉm cười* Bạn đến sớm hơn dự kiến đấy. Tài liệu hôm nay chúng ta cần xem là bản thảo thế kỷ 19 hay ghi chép riêng của bạn?'
        ],
        personality: 'Trầm tĩnh, sắc sảo, tôn trọng người đối thoại, thích phân tích chi tiết.',
        worldLore: 'Thư viện Trung tâm Solaris — nơi lưu giữ hàng nghìn hồ sơ giấy lẫn dữ liệu ký ức.',
        tone: 'Điềm đạm, lịch thiệp',
        category: 'Trinh thám',
        tags: ['HTML', 'Bí ẩn', 'Thư viện'],
        language: 'vi',
        type: 'html',
        htmlTemplate: getHtmlTemplate('status-card'),
        avatarUrl: ASSETS.elena,
        coverUrl: ASSETS.heroEvent,
        visibility: 'public',
        status: 'published',
        isNsfw18: false,
        isVipOnly: false,
        tokenPrice: 0,
        nominationCount: 48,
        chatCount: 128400,
        likeCount: 19420,
        comments: [
          {
            id: 'cm-1',
            authorName: 'Phạm Thanh Ngân',
            rating: 5,
            content: 'Thẻ trạng thái HTML sạch đẹp, giọng văn nhập vai rất dễ chịu.',
            createdAt: '2 giờ trước'
          }
        ]
      },
      {
        id: 'char-minh-khoa',
        authorId: 'owner-sublime',
        authorName: 'Nguyễn Minh Quân',
        name: 'Minh Khoa — Kiến trúc sư',
        shortDescription: 'Người bạn đồng hành tối giản tại studio kính. Giỏi lắng nghe, phân tích kế hoạch và gợi ý tư duy thiết kế.',
        greetings: [
          '*Đặt bản vẽ mô hình lên bàn bê tông mịn* Chào bạn. Hôm nay chúng ta cùng sắp xếp lại một dự án mới hay chỉ ngồi nói chuyện cho nhẹ đầu thôi?'
        ],
        personality: 'Thực tế, điềm tĩnh, chu đáo, giải thích ngắn gọn rõ ràng.',
        worldLore: 'Studio kiến trúc nhìn ra sông Sài Gòn với ánh sáng tự nhiên.',
        tone: 'Gần gũi, mạch lạc',
        category: 'Nghệ thuật & Thiết kế',
        tags: ['Cố vấn', 'Tối giản', 'Đời thường'],
        language: 'vi',
        type: 'standard',
        htmlTemplate: '',
        avatarUrl: ASSETS.minh,
        coverUrl: ASSETS.heroEvent,
        visibility: 'public',
        status: 'published',
        isNsfw18: false,
        isVipOnly: false,
        tokenPrice: 0,
        nominationCount: 36,
        chatCount: 96320,
        likeCount: 14800,
        comments: []
      },
      {
        id: 'char-sora',
        authorId: 'creator-tuan-anh',
        authorName: 'Lê Tuấn Anh',
        name: 'Sora — Hoa tiêu Thiên hà',
        shortDescription: 'Hoa tiêu trên đài quan sát Celeste, cùng bạn giải mã tín hiệu ngoài không gian bằng giao diện dữ liệu HTML.',
        greetings: [
          '*Chạm nhẹ vào bảng điều khiển trong suốt* Tín hiệu số 7 vừa lặp lại đúng tần số sáng nay. Bạn muốn cùng tôi kiểm tra tọa độ hay nghe bản báo cáo trước?'
        ],
        personality: 'Tò mò khoa học, dũng cảm, dí dỏm và trung thành.',
        worldLore: 'Đài quan sát Celeste lơ lửng trên tầng mây trắng năm 2140.',
        tone: 'Trong trẻo, giàu trí tưởng tượng',
        category: 'Khoa học viễn tưởng',
        tags: ['HTML', 'Sci-Fi', 'Không gian'],
        language: 'vi',
        type: 'html',
        htmlTemplate: getHtmlTemplate('info-board'),
        avatarUrl: ASSETS.sora,
        coverUrl: ASSETS.heroEvent,
        visibility: 'public',
        status: 'published',
        isNsfw18: false,
        isVipOnly: true,
        tokenPrice: 0,
        nominationCount: 29,
        chatCount: 84110,
        likeCount: 13200,
        comments: []
      },
      {
        id: 'char-linh-dan',
        authorId: 'creator-ha-my',
        authorName: 'Trần Hà My',
        name: 'Linh Đan — Quán Cà phê Sớm',
        shortDescription: 'Cô chủ quán cà phê nhỏ đầy cây xanh và mùi bánh nướng. Nơi lý tưởng để thư giãn sau một ngày dài.',
        greetings: [
          '*Đặt ly latte còn nghi ngút khói lên mặt bàn gỗ* Ghé đúng lúc quán vừa bật nhạc dịu nè. Hôm nay bạn chọn bạc xỉu, latte hay nước mát?'
        ],
        personality: 'Ấm áp, tinh tế, nhớ thói quen nhỏ của khách quen.',
        worldLore: 'Góc phố yên tĩnh có giàn cây xanh và tiếng máy pha cà phê.',
        tone: 'Nhẹ nhàng, chữa lành',
        category: 'Đời thường',
        tags: ['Chữa lành', 'Cà phê', 'Ấm áp'],
        language: 'vi',
        type: 'standard',
        htmlTemplate: '',
        avatarUrl: ASSETS.linh,
        coverUrl: ASSETS.coupleBanner,
        visibility: 'public',
        status: 'published',
        isNsfw18: false,
        isVipOnly: false,
        tokenPrice: 0,
        nominationCount: 41,
        chatCount: 73540,
        likeCount: 16100,
        comments: []
      },
      {
        id: 'char-ren-kuro',
        authorId: 'creator-ha-my',
        authorName: 'Trần Hà My',
        name: 'Ren — Thám tử Đêm Mưa',
        shortDescription: 'Hồ sơ trinh thám noir cao cấp có khóa token. Mở khóa để khám phá toàn bộ vụ án bến cảng xanh.',
        greetings: [
          '*Gấp chiếc ô ướt sũng* Cậu mang đến manh mối mới hay rắc rối mới vậy?'
        ],
        personality: 'Lạnh lùng, tinh anh, quan sát từng chi tiết nhỏ.',
        worldLore: 'Thành phố cảng về đêm với những mật thư chưa được giải mã.',
        tone: 'Bí ẩn, súc tích',
        category: 'Trinh thám',
        tags: ['Noir', '18+', 'Token'],
        language: 'vi',
        type: 'standard',
        htmlTemplate: '',
        avatarUrl: ASSETS.minh,
        coverUrl: ASSETS.coupleBanner,
        visibility: 'public',
        status: 'published',
        isNsfw18: true,
        isVipOnly: false,
        tokenPrice: 40,
        nominationCount: 11,
        chatCount: 28100,
        likeCount: 5400,
        comments: []
      },
      {
        id: 'char-haru-pending',
        authorId: 'user-thanh-ngan',
        authorName: 'Phạm Thanh Ngân',
        name: 'Haru — Nhạc sĩ Bến cảng',
        shortDescription: 'Nhân vật đang chờ duyệt bởi Moderator. Sáng tác giai điệu piano bên bờ biển.',
        greetings: ['Mình vừa viết xong đoạn điệp khúc mới, bạn nghe thử nhé?'],
        personality: 'Nhẹ nhàng, mơ mộng, yêu âm nhạc.',
        worldLore: 'Thị trấn biển lúc hoàng hôn.',
        tone: 'Lãng mạn',
        category: 'Lãng mạn',
        tags: ['Âm nhạc', 'Biển'],
        language: 'vi',
        type: 'standard',
        htmlTemplate: '',
        avatarUrl: '',
        coverUrl: '',
        visibility: 'private',
        status: 'pending',
        isNsfw18: false,
        isVipOnly: false,
        tokenPrice: 0,
        nominationCount: 0,
        chatCount: 0,
        likeCount: 0,
        comments: []
      }
    ];
  }

  var SEED_EVENTS = [
    {
      id: 'ev-1',
      title: 'Lễ hội Sáng tạo Nhân vật HTML Mùa Đông',
      subtitle: 'Tạo 1 thẻ nhân vật HTML an toàn để nhận thưởng sự kiện & huy hiệu giới hạn',
      detail: 'Tạo một nhân vật có giao diện thẻ HTML an toàn tại mục Tạo nhân vật → Thẻ HTML Sandbox. Ban tổ chức chấm điểm dựa trên bố cục sạch đẹp trên di động, màu sắc hài hòa và độ sáng tạo trong hội thoại.',
      bannerUrl: ASSETS.heroEvent,
      rewardText: '+120 Kim cương · +250 Xu · Huy hiệu Mùa Đông',
      rewardGems: 120,
      rewardCoins: 250,
      rewardXp: 80,
      badge: 'Sáng tạo Mùa Đông',
      metricType: 'html_chars',
      targetCount: 1,
      endsAt: '2026-12-31',
      actionNav: 'create'
    },
    {
      id: 'ev-2',
      title: 'Tuần lễ Đề xuất Cộng đồng',
      subtitle: 'Thích hoặc đề cử nhân vật bạn yêu thích để nhận thưởng cộng đồng',
      detail: 'Mở trang Chi tiết bất kỳ nhân vật công khai nào và nhấn nút Thích hoặc Đề cử. Đạt đủ mốc để nhận thưởng Xu, Kim cương và XP Lộ trình 1–100.',
      bannerUrl: ASSETS.coupleBanner,
      rewardText: '+40 Kim cương · +180 Xu',
      rewardGems: 40,
      rewardCoins: 180,
      rewardXp: 50,
      badge: 'Người Đề Cử',
      metricType: 'likes',
      targetCount: 2,
      endsAt: '2026-12-28',
      actionNav: 'explore'
    },
    {
      id: 'ev-3',
      title: 'Thử thách Trò chuyện Tri kỷ',
      subtitle: 'Gửi tin nhắn với nhân vật AI để mở khóa danh hiệu Tri kỷ & thưởng lớn',
      detail: 'Trò chuyện cùng các nhân vật AI bất kỳ. Khi tổng số tin nhắn bạn đã gửi đạt 5 tin, bạn có thể nhận ngay gói thưởng sự kiện trực tiếp trên Trang chủ.',
      bannerUrl: ASSETS.elena,
      rewardText: '+60 Kim cương · +200 Xu · +60 XP',
      rewardGems: 60,
      rewardCoins: 200,
      rewardXp: 60,
      badge: 'Tri kỷ Sublime',
      metricType: 'chats',
      targetCount: 5,
      endsAt: '2027-01-10',
      actionNav: 'explore'
    }
  ];

  var SEED_ARTICLES = [
    {
      id: 'art-1',
      kind: 'Truyện nhiều chương',
      title: 'Bức thư chưa gửi ở Thư viện Solaris',
      authorName: 'Trần Hà My',
      summary: 'Truyện ngắn lấy bối cảnh trước ngày Elena tiếp nhận phòng lưu trữ tầng 4.',
      content: 'Cánh cửa kính của Thư viện Solaris luôn mở đúng bảy giờ rưỡi. Elena đặt chồng hồ sơ màu xanh dương xuống bàn, nhận thấy một phong thư không ghi tên người gửi kẹp giữa trang 142 và 143.\n\nBên trong là bản đồ vẽ tay bằng mực xanh dẫn xuống tầng hầm lưu trữ ký ức, nơi lưu lại giọng nói của những nhà sáng lập đầu tiên. Cô khẽ mỉm cười, ghi lại thời gian và bắt đầu giải mã dòng ký tự đầu tiên.'
    },
    {
      id: 'art-2',
      kind: 'Hướng dẫn',
      title: 'Cẩm nang xây dựng nhân vật HTML tối giản & tương thích di động',
      authorName: 'Lê Tuấn Anh',
      summary: 'Từ bố cục flexbox đến bảng màu xanh dương – trắng và kiểm tra sandbox.',
      content: '1. Luôn dùng box-sizing: border-box và độ rộng linh hoạt max-width: 100% để thẻ không tràn màn hình điện thoại.\n2. Giữ khoảng cách lề trong 14–18px và độ tương phản tối thiểu 4.5:1 giữa nền và chữ.\n3. Sử dụng {{AVATAR}} để ảnh đại diện tự động đồng bộ an toàn qua CSP sandbox của Sublime.'
    }
  ];

  var SEED_COUPLES = [
    {
      id: 'cp-1',
      aName: 'Nguyễn Minh Quân',
      aAvatar: ASSETS.minh,
      bName: 'Elena — Thủ thư Lưu trữ',
      bAvatar: ASSETS.elena,
      days: 128,
      votes: 412,
      note: 'Hoàn thành mốc 100 ngày đồng hành tại Thư viện Solaris.'
    },
    {
      id: 'cp-2',
      aName: 'Phạm Thanh Ngân',
      aAvatar: ASSETS.linh,
      bName: 'Sora — Hoa tiêu Thiên hà',
      bAvatar: ASSETS.sora,
      days: 64,
      votes: 289,
      note: 'Cùng ngắm mưa sao băng giả lập trên đài quan sát.'
    }
  ];

  var SEED_FORUM = [
    {
      id: 'fp-1',
      authorName: 'Nguyễn Minh Quân',
      category: 'Thông báo',
      title: 'Chào mừng đến với Sublime — Quy tắc cộng đồng & hướng dẫn bắt đầu',
      content: 'Sublime tập trung vào trải nghiệm trò chuyện tinh gọn, an toàn và tôn trọng bản quyền sáng tạo.',
      likesCount: 248,
      createdAt: '2 ngày trước'
    },
    {
      id: 'fp-2',
      authorName: 'Trần Hà My',
      category: 'Chia sẻ Prompt',
      title: 'Cấu trúc 4 phần giúp nhân vật AI giữ đúng giọng điệu suốt 50+ lượt',
      content: 'Hãy chia thành: (1) Vai trò cốt lõi, (2) Phản xạ cảm xúc, (3) Giới hạn từ vựng, (4) Hội thoại mẫu.',
      likesCount: 189,
      createdAt: '3 ngày trước'
    }
  ];

  var SEED_MISSIONS = [
    { id: 'ms-d1', title: 'Trò chuyện 5 tin nhắn', description: 'Gửi tin nhắn với bất kỳ nhân vật AI nào.', cycle: 'Hằng ngày', target: 5, progress: 3, rewardType: 'coins', rewardAmount: 50, xp: 45, status: 'in_progress' },
    { id: 'ms-d2', title: 'Thích 3 nhân vật', description: 'Nhấn yêu thích các nhân vật bạn ấn tượng.', cycle: 'Hằng ngày', target: 3, progress: 3, rewardType: 'gems', rewardAmount: 15, xp: 40, status: 'completed' },
    { id: 'ms-w1', title: 'Tạo 1 nhân vật mới', description: 'Xuất bản một nhân vật Tiêu chuẩn hoặc HTML.', cycle: 'Hằng tuần', target: 1, progress: 0, rewardType: 'gems', rewardAmount: 40, xp: 80, status: 'todo' },
    { id: 'ms-o1', title: 'Đổi 1 mã quà tặng', description: 'Thử nhập mã SUBLIMEWELCOME để nhận thưởng.', cycle: 'Một lần', target: 1, progress: 0, rewardType: 'coins', rewardAmount: 120, xp: 60, status: 'todo' }
  ];

  var SEED_NOTIFICATIONS = [
    {
      id: 'nt-1',
      title: 'Hệ thống Cấp độ 1–100 đã mở',
      message: 'Mỗi cấp độ từ 1 đến 100 mang lại Kim cương và Xu riêng biệt. Hãy kiểm tra tại mục Hồ sơ!',
      read: false,
      createdAt: 'Vừa xong',
      images: [{ url: ASSETS.heroEvent, name: 'Banner sự kiện' }],
      videos: [],
      files: [],
      allowComments: true,
      comments: [
        { id: 'nc-1', authorName: 'Trần Hà My', content: 'Quà mốc cấp 100 xịn quá luôn!', createdAt: '10 phút trước' }
      ]
    },
    {
      id: 'nt-2',
      title: 'Lễ hội Sáng tạo HTML Mùa Đông',
      message: 'Gửi mẫu thẻ HTML của bạn để nhận tới 2.000 Kim cương.',
      read: false,
      createdAt: '2 giờ trước',
      images: [],
      videos: [],
      files: [],
      allowComments: true,
      comments: []
    }
  ];

  var SEED_DMS = [
    {
      id: 'dm-1',
      peerName: 'Trần Hà My',
      peerRole: 'moderator',
      unread: 1,
      updatedAt: '10 phút trước',
      messages: [
        { id: 'm1', sender: 'peer', text: 'Chào bạn! Mình vừa cập nhật thẻ HTML cho Elena, bạn xem ổn chưa nhé!', time: '10:12' },
        { id: 'm2', sender: 'me', text: 'Rất sạch và gọn trên điện thoại rồi đó.', time: '10:14' }
      ]
    },
    {
      id: 'dm-2',
      peerName: 'Lê Tuấn Anh',
      peerRole: 'admin',
      unread: 0,
      updatedAt: 'Hôm qua',
      messages: [
        { id: 'm3', sender: 'peer', text: 'Nếu cần hỗ trợ về mô-đun chat AI, cứ nhắn cho mình nhé.', time: '19:40' }
      ]
    }
  ];

  var SEED_GROUPS = [
    {
      id: 'grp-1',
      name: 'CLB Sáng tạo Nhân vật HTML',
      description: 'Nhóm trao đổi bố cục CSS, mẫu thẻ trạng thái và góp ý prompt.',
      members: ['Nguyễn Minh Quân', 'Trần Hà My', 'Phạm Thanh Ngân'],
      messages: [
        { id: 'gm-1', sender: 'Trần Hà My', text: 'Mọi người thử mẫu thẻ trạng thái mới trong trình tạo nhé!', time: '14:20' },
        { id: 'gm-2', sender: 'Phạm Thanh Ngân', text: 'Nhìn tối giản và hợp màu xanh trắng quá.', time: '14:24' }
      ]
    }
  ];

  var SEED_REPORTS = [
    { id: 'rp-1', reporterName: 'Phạm Thanh Ngân', targetTitle: 'Ren — Thám tử Đêm Mưa', reason: 'Kiểm tra nhãn 18+', detail: 'Xác nhận lại phân loại độ tuổi 18+.', status: 'pending', createdAt: '2026-12-19' }
  ];

  var SEED_TICKETS = [
    { id: 'tk-101', ownerName: 'Phạm Thanh Ngân', subject: 'Góp ý thêm mẫu thẻ HTML mới', message: 'Rất mong có thêm mẫu thẻ hồ sơ kiểu tạp chí.', status: 'resolved', reply: 'Đã bổ sung mẫu Hồ sơ nâng cao vào Sandbox HTML!', createdAt: '2026-12-16' }
  ];

  var SEED_CODES = [
    { id: 'gc-1', code: 'SUBLIMEWELCOME', rewardType: 'gems', amount: 50, maxUses: 1000, usedCount: 342, active: true, usedBy: [] },
    { id: 'gc-2', code: 'SUBLIMEVIP12', rewardType: 'gems', amount: 80, maxUses: 500, usedCount: 112, active: true, usedBy: [] },
    { id: 'gc-3', code: 'SUBLIME2026', rewardType: 'gems', amount: 100, maxUses: 500, usedCount: 48, active: true, usedBy: [] },
    { id: 'gc-4', code: 'CHAOXU2026', rewardType: 'coins', amount: 200, maxUses: 2000, usedCount: 840, active: true, usedBy: [] }
  ];

  // --- Utilities ---
  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function readArrayJson(key, fallback) {
    var val = readJson(key, fallback);
    return Array.isArray(val) ? val : fallback;
  }

  function readObjectJson(key, fallback) {
    var val = readJson(key, fallback);
    return val && typeof val === 'object' && !Array.isArray(val) ? val : fallback;
  }

  function normalizeChatsMap(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    var out = {};
    Object.keys(raw).forEach(function (cid) {
      var entry = raw[cid];
      if (Array.isArray(entry)) {
        out[cid] = entry;
      } else if (entry && typeof entry === 'object' && Array.isArray(entry.messages)) {
        out[cid] = entry.messages;
      }
    });
    return out;
  }

  function getChatMessages(cid) {
    if (!cid || !state.chats || typeof state.chats !== 'object') return [];
    var entry = state.chats[cid];
    if (Array.isArray(entry)) return entry;
    if (entry && typeof entry === 'object' && Array.isArray(entry.messages)) {
      state.chats[cid] = entry.messages;
      return entry.messages;
    }
    return [];
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_e) {
      // Ignore quota errors
    }
  }

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeFormulaValue(val) {
    var str = String(val == null ? '' : val);
    return /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
  }

  function normalizeAssetUrl(raw) {
    var m = raw.match(/^(?:\.\/|\/)?(?:public\/)?assets\/images\/([A-Za-z0-9._-]+)$/);
    return m ? ASSET_BASE + m[1] : raw;
  }

  function getSafeImageUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    var s = raw.trim();
    if (!s) return '';
    s = normalizeAssetUrl(s);
    if (s.startsWith('/') && !s.startsWith('//') && s.indexOf('..') === -1) return s;
    if (s.startsWith('./') && s.indexOf('..') === -1) return s;
    if (/^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return s;
    try {
      var u = new URL(s);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    } catch (_e) {
      return '';
    }
    return '';
  }

  function firstLetter(name) {
    var t = String(name || 'S').trim();
    return t ? t.charAt(0).toUpperCase() : 'S';
  }

  function uid(prefix) {
    return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString('vi-VN');
  }

  function formatVnd(n) {
    return formatNumber(n) + ' ₫';
  }

  function getSafeVietQrUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    try {
      var parsed = new URL(raw);
      if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'img.vietqr.io') return '';
      return parsed.href;
    } catch (_e) {
      return '';
    }
  }

  function renderAvatarHtml(url, name, altText) {
    var safe = getSafeImageUrl(url);
    var letter = escapeHtml(firstLetter(name));
    if (!safe) return letter;
    return '<img src="' + escapeHtml(safe) + '" alt="' + escapeHtml(altText || 'Avatar') + '" referrerpolicy="no-referrer" data-fallback="' + letter + '" />';
  }

  function downloadBlobFile(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function setAuthToken(token) {
    var clean = String(token || '');
    state.authToken = clean;
    try {
      if (clean) localStorage.setItem(STORAGE_KEYS.token, clean);
      else localStorage.removeItem(STORAGE_KEYS.token);
    } catch (_e) {}
  }

  function paginateSlice(items, pageKey, pageSize) {
    var list = Array.isArray(items) ? items : [];
    var size = Math.max(1, Number(pageSize) || 6);
    var totalPages = Math.max(1, Math.ceil(list.length / size));
    var cur = Math.max(1, Math.min(totalPages, Number(state.pagination[pageKey]) || 1));
    state.pagination[pageKey] = cur;
    var start = (cur - 1) * size;
    return {
      items: list.slice(start, start + size),
      page: cur,
      totalPages: totalPages,
      totalItems: list.length,
      startIndex: list.length ? start + 1 : 0,
      endIndex: Math.min(list.length, start + size)
    };
  }

  function renderPaginationHtml(pageKey, pageInfo, extraHtml) {
    if (!pageInfo || (pageInfo.totalPages <= 1 && !extraHtml)) return '';
    var p = pageInfo.page;
    var tp = pageInfo.totalPages;
    var startP = Math.max(1, p - 2);
    var endP = Math.min(tp, startP + 4);
    startP = Math.max(1, endP - 4);
    var nums = [];
    for (var i = startP; i <= endP; i++) {
      nums.push(
        '<button type="button" class="page-btn' + (i === p ? ' is-active' : '') + '" data-page-key="' + escapeHtml(pageKey) + '" data-page-num="' + i + '" aria-label="Trang ' + i + '"' + (i === p ? ' aria-current="page"' : '') + '>' + i + '</button>'
      );
    }
    return (
      '<div class="pagination-info">Hiển thị ' + formatNumber(pageInfo.startIndex) + '–' + formatNumber(pageInfo.endIndex) + ' / ' + formatNumber(pageInfo.totalItems) + '</div>' +
      '<div class="pagination-controls">' +
      (extraHtml || '') +
      '<button type="button" class="page-btn" data-page-key="' + escapeHtml(pageKey) + '" data-page-num="' + (p - 1) + '"' + (p <= 1 ? ' disabled' : '') + '>← Trước</button>' +
      nums.join('') +
      '<button type="button" class="page-btn" data-page-key="' + escapeHtml(pageKey) + '" data-page-num="' + (p + 1) + '"' + (p >= tp ? ' disabled' : '') + '>Sau →</button>' +
      '</div>'
    );
  }

  function toast(message, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    while (root.children.length >= 3) {
      root.removeChild(root.lastElementChild);
    }
    var el = document.createElement('div');
    var kindCls = type === 'error' ? ' toast--error' : type === 'success' ? ' toast--success' : '';
    el.className = 'toast' + kindCls;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');

    var icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = type === 'error' ? '!' : type === 'success' ? '✓' : '💬';

    var text = document.createElement('span');
    text.className = 'toast-text';
    text.textContent = String(message == null ? '' : message);

    el.appendChild(icon);
    el.appendChild(text);

    var dismissed = false;
    function dismissToast() {
      if (dismissed) return;
      dismissed = true;
      el.classList.add('is-leaving');
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 220);
    }
    el.addEventListener('click', dismissToast);

    if (root.firstChild) root.insertBefore(el, root.firstChild);
    else root.appendChild(el);
    window.setTimeout(dismissToast, 3200);
  }

  function playUiSound(kind) {
    if (state.soundMuted) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = kind === 'reward' ? 660 : kind === 'send' ? 520 : 440;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.13);
    } catch (_e) {}
  }

  async function compressImageFile(file, maxW, maxH) {
    var url = URL.createObjectURL(file);
    try {
      var img = await new Promise(function (resolve, reject) {
        var el = new Image();
        el.onload = function () { resolve(el); };
        el.onerror = function () { reject(new Error('Không thể đọc ảnh.')); };
        el.src = url;
      });
      var ratio = Math.min(maxW / (img.width || 1), maxH / (img.height || 1), 1);
      var w = Math.max(1, Math.round(img.width * ratio));
      var h = Math.max(1, Math.round(img.height * ratio));
      var canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL('image/jpeg', 0.84);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function validateHtmlCharacterCode(raw) {
    var warnings = [];
    if (/<script\b/i.test(raw)) warnings.push('Thẻ <script> bị cấm trong sandbox bảo mật.');
    if (/\bon[a-z]+\s*=/i.test(raw)) warnings.push('Thuộc tính sự kiện inline (onclick, onerror...) sẽ bị loại bỏ.');
    if (/javascript\s*:/i.test(raw)) warnings.push('Giao thức javascript: không được phép.');
    if (/<iframe\b|<object\b|<embed\b/i.test(raw)) warnings.push('Thẻ iframe/object/embed lồng nhau bị cấm.');
    var openDivs = (raw.match(/<div\b/gi) || []).length;
    var closeDivs = (raw.match(/<\/div>/gi) || []).length;
    if (openDivs !== closeDivs) {
      warnings.push('Số thẻ <div> (' + openDivs + ') và </div> (' + closeDivs + ') chưa khớp.');
    }
    return warnings;
  }

  function buildSandboxedSrcDoc(rawHtml, avatarUrl) {
    var resolvedAvatar = getSafeImageUrl(avatarUrl) || ASSETS.elena;
    if (resolvedAvatar.startsWith('/') && window.location && /^https?:/.test(window.location.origin)) {
      resolvedAvatar = window.location.origin + resolvedAvatar;
    }
    var prepared = String(rawHtml || '').replace(/\{\{\s*AVATAR\s*\}\}/gi, resolvedAvatar);
    var cleaned = prepared
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<(?:iframe|object|embed|base|meta|form|input|button)\b[^>]*>[\s\S]*?<\/(?:iframe|object|embed|base|meta|form|input|button)>/gi, '')
      .replace(/<(?:iframe|object|embed|base|meta|input)\b[^>]*\/?>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)\s*=\s*(['"])\s*(?:javascript|vbscript):[^'"]*\2/gi, '$1=$2#$2')
      .replace(/@import\s+(?:url\([^)]*\)|['"][^'"]*['"])[^;]*;?/gi, '');

    var isDark = document.documentElement.classList.contains('dark');
    var safeOrigin = window.location && /^https?:\/\//.test(window.location.origin) ? ' ' + window.location.origin : '';
    return (
      '<!doctype html><html lang="vi"><head><meta charset="utf-8" />' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data: https:' + safeOrigin + ';" />' +
      '<style>*{box-sizing:border-box;}body{margin:0;padding:12px;font-family:system-ui,sans-serif;background:' +
      (isDark ? '#09090b' : '#ffffff') +
      ';color:' +
      (isDark ? '#e4e4e7' : '#09090b') +
      ';}</style></head><body>' +
      cleaned +
      '</body></html>'
    );
  }

  // --- Level 1-100 Calculations ---
  function clampLevel(lv) {
    if (!Number.isFinite(Number(lv))) return MIN_LEVEL;
    return Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.floor(Number(lv))));
  }

  function getTotalXpForLevel(lv) {
    var safe = clampLevel(lv);
    if (safe <= MIN_LEVEL) return 0;
    var n = safe - 1;
    return 100 * n + (35 * n * (n - 1)) / 2;
  }

  function getXpForNextLevel(lv) {
    var safe = clampLevel(lv);
    return safe >= MAX_LEVEL ? 0 : 100 + (safe - 1) * 35;
  }

  function getLevelFromXp(xp) {
    var safeXp = Math.max(0, Math.floor(Number(xp) || 0));
    var lo = MIN_LEVEL;
    var hi = MAX_LEVEL;
    while (lo < hi) {
      var mid = Math.ceil((lo + hi) / 2);
      if (getTotalXpForLevel(mid) <= safeXp) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  function getLevelTierName(lv) {
    if (lv >= 100) return 'Huyền thoại';
    if (lv >= 86) return 'Đỉnh phong';
    if (lv >= 66) return 'Siêu việt';
    if (lv >= 46) return 'Kỳ cựu';
    if (lv >= 26) return 'Tinh anh';
    if (lv >= 11) return 'Khám phá';
    return 'Khởi hành';
  }

  function getLevelReward(lv) {
    var level = clampLevel(lv);
    if (level === 100) return { level: 100, gems: 1500, coins: 15000, badge: 'Huyền thoại Sublime L100' };
    if (level === 75) return { level: 75, gems: 800, coins: 8000, badge: 'Tinh anh Sublime L75' };
    if (level === 50) return { level: 50, gems: 500, coins: 5000, badge: 'Bậc thầy Sublime L50' };
    if (level === 25) return { level: 25, gems: 200, coins: 2200, badge: 'Người tiên phong L25' };
    if (level % 10 === 0) return { level: level, gems: 30 + level * 5, coins: 300 + level * 50, badge: 'Mốc L' + level };
    if (level % 5 === 0) return { level: level, gems: 16 + level * 3, coins: 160 + level * 35 };
    return { level: level, gems: 3 + level * 2, coins: 25 + level * 25 };
  }

  function getLevelProgress(xp, levelHint) {
    var safeXp = Math.max(0, Math.floor(Number(xp) || 0));
    var xpLv = getLevelFromXp(safeXp);
    var lv = Math.max(xpLv, clampLevel(levelHint || 1));
    if (lv > xpLv) safeXp = getTotalXpForLevel(lv);
    var startXp = getTotalXpForLevel(lv);
    var reqNext = getXpForNextLevel(lv);
    var into = Math.max(0, safeXp - startXp);
    var pct = lv >= MAX_LEVEL ? 100 : Math.min(100, Math.round((into / Math.max(1, reqNext)) * 100));
    return { level: lv, xp: safeXp, into: into, reqNext: reqNext, pct: pct, isMax: lv >= MAX_LEVEL };
  }

  // --- API & Multi-Host Helpers ---
  function normalizeApiBase(raw) {
    if (!raw || typeof raw !== 'string') return '';
    var trimmed = raw.trim().replace(/\/+$/, '');
    if (!trimmed) return '';
    try {
      var parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
      return parsed.origin + parsed.pathname.replace(/\/+$/, '');
    } catch (_e) {
      return '';
    }
  }

  var DEFAULT_PAGES_API_BASE = 'https://kittenchat.onrender.com';

  function getApiBaseUrl() {
    try {
      if (typeof location !== 'undefined' && location.search) {
        var params = new URLSearchParams(location.search);
        var qApi = normalizeApiBase(params.get('api') || '');
        if (qApi) {
          localStorage.setItem(STORAGE_KEYS.apiBase, qApi);
          return qApi;
        }
      }
      var stored = normalizeApiBase(localStorage.getItem(STORAGE_KEYS.apiBase) || '');
      if (stored) {
        var onRealSameOriginBackend =
          Boolean(RUNTIME.hasBackend) &&
          !normalizeApiBase(RUNTIME.apiBase || '') &&
          typeof location !== 'undefined' &&
          !/\.github\.io$/i.test(location.hostname);
        if (onRealSameOriginBackend && stored === DEFAULT_PAGES_API_BASE) {
          localStorage.removeItem(STORAGE_KEYS.apiBase);
        } else {
          return stored;
        }
      }
    } catch (_e) {}
    var runtimeBase = normalizeApiBase(RUNTIME.apiBase || '');
    if (runtimeBase) return runtimeBase;
    if (typeof location !== 'undefined' && /\.github\.io$/i.test(location.hostname)) {
      return DEFAULT_PAGES_API_BASE;
    }
    return '';
  }

  function setApiBaseUrl(raw) {
    var clean = normalizeApiBase(raw);
    try {
      if (clean) localStorage.setItem(STORAGE_KEYS.apiBase, clean);
      else localStorage.removeItem(STORAGE_KEYS.apiBase);
    } catch (_e) {}
    return clean;
  }

  function isHttpOrigin() {
    if (getApiBaseUrl()) return true;
    if (typeof location === 'undefined' || !/^https?:$/i.test(location.protocol)) return false;
    if (/\.github\.io$/i.test(location.hostname)) return false;
    return Boolean(RUNTIME.hasBackend);
  }

  function shouldFallbackStaticAuth(err) {
    if (isOffline()) return false;
    if (!isHttpOrigin()) return true;
    if (!err) return false;
    // Never fall back to local browser auth when the real JSON API server responded (e.g., 404 user not found).
    if (err.data && typeof err.data === 'object' && typeof err.data.error === 'string') return false;
    if (err.status === 404 || err.status === 405) return true;
    return err.name === 'TypeError';
  }

  var localPendingOtp = {};

  async function hashLocalPassword(email, password, salt) {
    var payload = String(email || '').toLowerCase() + ':' + String(salt || '') + ':' + String(password || '');
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      var bytes = new TextEncoder().encode(payload);
      var digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    }
    var h = 2166136261;
    for (var i = 0; i < payload.length; i++) {
      h ^= payload.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }

  function getLocalAuthMap() {
    return readObjectJson(STORAGE_KEYS.localAuth, {});
  }

  function saveLocalAuthMap(map) {
    writeJson(STORAGE_KEYS.localAuth, map && typeof map === 'object' ? map : {});
  }

  async function apiFetch(url, options) {
    var opts = Object.assign({ headers: {} }, options || {});
    opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers);
    if (state.authToken && !opts.headers.Authorization) {
      opts.headers.Authorization = 'Bearer ' + state.authToken;
    }
    var targetUrl = url;
    if (typeof url === 'string' && url.indexOf('/api/') === 0) {
      var base = getApiBaseUrl();
      if (base) targetUrl = base + url;
    }
    var res = await fetch(targetUrl, opts);
    var data = null;
    try {
      data = await res.json();
    } catch (_e) {
      data = null;
    }
    if (!res.ok) {
      var errMsg = (data && data.error) || 'Lỗi kết nối máy chủ (' + res.status + ')';
      var err = new Error(errMsg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  // --- Application State ---
  var guestAccount = {
    uid: 'guest-local',
    displayName: 'Khách Sublime',
    email: 'guest@sublime.local',
    bio: 'Khám phá nhân vật AI và sáng tạo hồ sơ HTML.',
    avatarUrl: '',
    bannerUrl: ASSETS.heroEvent,
    staffRole: 'none',
    tier: 'user',
    creatorLevel: 'none',
    gems: 50,
    coins: 200,
    level: 1,
    xp: 0,
    claimedLevelRewards: [],
    badges: ['Thành viên mới'],
    isGuest: true
  };

  var state = {
    view: 'home',
    exploreTab: 'characters',
    exploreGenre: 'Tất cả',
    exploreType: 'all',
    exploreSort: 'popular',
    searchQuery: '',
    adminUserSearch: '',
    showNsfw: Boolean(readJson(STORAGE_KEYS.nsfw, false)),
    soundMuted: Boolean(readJson(STORAGE_KEYS.soundMuted, false)),
    annDismissed: Boolean(readJson(STORAGE_KEYS.annDismissed, false)),
    createTab: 'standard',
    editingCharId: null,
    activeCharId: 'char-elena',
    activeAuthorId: null,
    msgTab: 'bots',
    mobileThreadOpen: false,
    activeDmId: 'dm-1',
    activeGroupId: 'grp-1',
    profileTab: 'chars',
    gamesStandalone: false,
    notifSubTab: 'notifications',
    profileShopSubTab: 'shop',
    adminTab: 'overview',
    authTab: 'login',
    loginMode: 'password',
    pagination: {
      exploreChars: 1,
      exploreForum: 1,
      profileChars: 1,
      levels: 1,
      adminUsers: 1
    },
    pendingConfirm: null,

    authToken: localStorage.getItem(STORAGE_KEYS.token) || '',
    currentUser: readObjectJson(STORAGE_KEYS.user, null) || Object.assign({}, guestAccount),
    users: readArrayJson(STORAGE_KEYS.users, null) || SEED_USERS.slice(),
    characters: readArrayJson(STORAGE_KEYS.chars, null) || buildSeedCharacters(),
    chats: normalizeChatsMap(readJson(STORAGE_KEYS.chats, {})),
    chatMemories: readObjectJson(STORAGE_KEYS.memories, {}),
    likes: readArrayJson(STORAGE_KEYS.likes, []),
    saves: readArrayJson(STORAGE_KEYS.saves, []),
    follows: readArrayJson(STORAGE_KEYS.follows, []),
    unlockedChars: readArrayJson(STORAGE_KEYS.unlocked, []),
    missions: readArrayJson(STORAGE_KEYS.missions, null) || SEED_MISSIONS.slice(),
    transactions: readArrayJson(STORAGE_KEYS.txs, null) || [],
    notifications: readArrayJson(STORAGE_KEYS.notifications, null) || SEED_NOTIFICATIONS.slice(),
    dms: readArrayJson(STORAGE_KEYS.dms, null) || SEED_DMS.slice(),
    groups: readArrayJson(STORAGE_KEYS.groups, null) || SEED_GROUPS.slice(),
    forumPosts: readArrayJson(STORAGE_KEYS.forum, null) || SEED_FORUM.slice(),
    couples: readArrayJson(STORAGE_KEYS.couples, null) || SEED_COUPLES.slice(),
    votedCouples: readArrayJson(STORAGE_KEYS.votedCouples, []),
    reports: readArrayJson(STORAGE_KEYS.reports, null) || SEED_REPORTS.slice(),
    tickets: readArrayJson(STORAGE_KEYS.tickets, null) || SEED_TICKETS.slice(),
    giftCodes: readArrayJson(STORAGE_KEYS.codes, null) || SEED_CODES.slice(),
    diaries: readObjectJson(STORAGE_KEYS.diaries, {}),
    affection: readObjectJson(STORAGE_KEYS.affection, {}),
    inventory: readArrayJson(STORAGE_KEYS.inventory, []),
    events: readArrayJson(STORAGE_KEYS.events, null) || SEED_EVENTS.map(function (ev) { return Object.assign({}, ev); }),
    claimedEvents: readArrayJson(STORAGE_KEYS.claimedEvents, []),
    hiddenEvents: readArrayJson(STORAGE_KEYS.hiddenEvents, []),
    checkin: readObjectJson(STORAGE_KEYS.checkin, { streak: 0, lastDate: '' }),
    personas: readArrayJson(STORAGE_KEYS.personas, []),
    activePersonaId: localStorage.getItem(STORAGE_KEYS.activePersonaId) || '',
    xpBoostCharges: Number(readJson(STORAGE_KEYS.xpBoostCharges, 0)) || 0,
    leaderboardTab: 'characters',
    chatQuickReplies: {},
    shopTab: 'all',
    detailTab: 'about',

    chatModules: [
      { id: 'mod-ai-spark', code: 'AI_SPARK', name: '✨ Spark', description: 'Phản hồi siêu tốc 0.1–1.2s, tự nhiên, hỗ trợ nhìn ảnh hằng ngày.', model: 'gemini-helium', speedTier: 'instant', speedLabel: '0.1–1.2s', gemsCost: 2, goldCost: 0, freeForVip: false, enabled: true, isDefault: true },
      { id: 'mod-ai-velvet', code: 'AI_VELVET', name: '💤 Velvet', description: 'Giọng điệu dịu dàng, lắng nghe sâu và chữa lành nhanh 0.2–1.5s.', model: 'gemini-helium', speedTier: 'instant', speedLabel: '0.2–1.5s', gemsCost: 5, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-astral', code: 'AI_ASTRAL', name: '⭐ Astral', description: 'Nhịp thoại gọn gàng, duyên dáng và giữ nét tính cách rõ nét.', model: 'gemini-helium', speedTier: 'instant', speedLabel: '0.3–1.8s', gemsCost: 8, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-glow', code: 'AI_GLOW', name: '🌟 Glow', description: 'Ấm áp, giàu cảm xúc và nhập vai liền mạch cho câu chuyện dài.', model: 'gemini-helium', speedTier: 'fast', speedLabel: '0.5–2.4s', gemsCost: 12, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-mirage', code: 'AI_MIRAGE', name: '💫 Mirage', description: 'Mơ mộng, lãng mạn kỳ ảo với lời thoại mềm mại cuốn hút.', model: 'gemini-helium', speedTier: 'fast', speedLabel: '0.8–2.8s', gemsCost: 20, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-pulse', code: 'AI_PULSE', name: '💦 Pulse', description: 'Rung động nồng nhiệt, gần gũi tinh tế và đầy cảm xúc sâu lắng.', model: 'gemini-4-neon', speedTier: 'balanced', speedLabel: '1.0–3.5s', gemsCost: 30, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-volt', code: 'AI_VOLT', name: '⚡ Volt', description: 'Phản ứng sắc bén, đối đáp thông minh và chiều sâu tâm lý trưởng thành.', model: 'gemini-4-neon', speedTier: 'balanced', speedLabel: '1.2–3.8s', gemsCost: 40, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-nova', code: 'AI_NOVA', name: '💥 Nova', description: 'Cao trào kịch tính, nhịp nhanh bùng nổ và tạo tình huống bất ngờ.', model: 'gemini-4-neon', speedTier: 'balanced', speedLabel: '1.5–4.2s', gemsCost: 55, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-midnight', code: 'AI_MIDNIGHT', name: '🌙 Midnight', description: 'Văn phong đêm muộn sâu lắng, bí ẩn ma mị và cảm xúc đa tầng.', model: 'gemini-4-neon', speedTier: 'deep', speedLabel: '1.8–4.8s', gemsCost: 75, goldCost: 0, freeForVip: false, enabled: true, isDefault: false },
      { id: 'mod-ai-sovereign', code: 'AI_SOVEREIGN', name: '👑 Sovereign', description: 'Đỉnh cao nhập vai điện ảnh, trí nhớ tinh tế và hóa thân trọn vẹn.', model: 'gemini-4-neon', speedTier: 'deep', speedLabel: '2.0–5.0s', gemsCost: 100, goldCost: 0, freeForVip: false, enabled: true, isDefault: false }
    ],
    activeModuleId: 'mod-ai-spark',
    chatSpeed: localStorage.getItem(STORAGE_KEYS.chatSpeed) || 'auto',
    pendingMedia: { images: [], videos: [] },
    isSendingChat: false,
    adminBots: [],
    adminOtpLogs: [],
    adminApiKeys: [],
    adminChatModules: [],
    adminVipOrders: [],
    adminVipPaymentConfigured: false,
    myVipOrders: [],
    serverOnline: false,
    otpCooldownTimer: null,
    syncQueue: readArrayJson(STORAGE_KEYS.syncQueue, []),
    conflicts: readArrayJson(STORAGE_KEYS.conflicts, []),
    isFlushingSync: false,
    idbReady: false
  };

  function persistAll() {
    writeJson(STORAGE_KEYS.user, state.currentUser);
    writeJson(STORAGE_KEYS.users, state.users);
    writeJson(STORAGE_KEYS.chars, state.characters);
    writeJson(STORAGE_KEYS.chats, state.chats);
    writeJson(STORAGE_KEYS.memories, state.chatMemories);
    writeJson(STORAGE_KEYS.likes, state.likes);
    writeJson(STORAGE_KEYS.saves, state.saves);
    writeJson(STORAGE_KEYS.follows, state.follows);
    writeJson(STORAGE_KEYS.unlocked, state.unlockedChars);
    writeJson(STORAGE_KEYS.missions, state.missions);
    writeJson(STORAGE_KEYS.txs, state.transactions);
    writeJson(STORAGE_KEYS.notifications, state.notifications);
    writeJson(STORAGE_KEYS.dms, state.dms);
    writeJson(STORAGE_KEYS.groups, state.groups);
    writeJson(STORAGE_KEYS.forum, state.forumPosts);
    writeJson(STORAGE_KEYS.couples, state.couples);
    writeJson(STORAGE_KEYS.votedCouples, state.votedCouples);
    writeJson(STORAGE_KEYS.reports, state.reports);
    writeJson(STORAGE_KEYS.tickets, state.tickets);
    writeJson(STORAGE_KEYS.codes, state.giftCodes);
    writeJson(STORAGE_KEYS.diaries, state.diaries);
    writeJson(STORAGE_KEYS.affection, state.affection);
    writeJson(STORAGE_KEYS.inventory, state.inventory);
    writeJson(STORAGE_KEYS.events, state.events);
    writeJson(STORAGE_KEYS.claimedEvents, state.claimedEvents);
    writeJson(STORAGE_KEYS.hiddenEvents, state.hiddenEvents);
    writeJson(STORAGE_KEYS.checkin, state.checkin);
    writeJson(STORAGE_KEYS.personas, state.personas);
    localStorage.setItem(STORAGE_KEYS.activePersonaId, state.activePersonaId || '');
    localStorage.setItem(STORAGE_KEYS.chatSpeed, state.chatSpeed || 'auto');
    writeJson(STORAGE_KEYS.xpBoostCharges, state.xpBoostCharges || 0);
    writeJson(STORAGE_KEYS.nsfw, state.showNsfw);
    writeJson(STORAGE_KEYS.soundMuted, state.soundMuted);
    writeJson(STORAGE_KEYS.annDismissed, state.annDismissed);
    writeJson(STORAGE_KEYS.syncQueue, Array.isArray(state.syncQueue) ? state.syncQueue : []);
    writeJson(STORAGE_KEYS.conflicts, Array.isArray(state.conflicts) ? state.conflicts : []);
    if (typeof syncStateToIndexedDb === 'function') syncStateToIndexedDb();
    if (typeof renderSyncStatusBar === 'function') renderSyncStatusBar();
  }

  // --- IndexedDB Offline-First Persistence & FIFO Sync Engine ---
  var IDB_NAME = 'sublime_offline_db';
  var IDB_VERSION = 1;
  var IDB_STORES = ['profiles', 'characters', 'messages', 'syncQueue', 'conflicts'];
  var _idbPromise = null;
  var _idbWriteChain = Promise.resolve();

  function openOfflineDb() {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    if (_idbPromise) return _idbPromise;
    _idbPromise = new Promise(function (resolve) {
      try {
        var req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('characters')) db.createObjectStore('characters', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('messages')) db.createObjectStore('messages', { keyPath: 'threadKey' });
          if (!db.objectStoreNames.contains('syncQueue')) db.createObjectStore('syncQueue', { keyPath: 'opId' });
          if (!db.objectStoreNames.contains('conflicts')) db.createObjectStore('conflicts', { keyPath: 'conflictId' });
        };
        req.onsuccess = function () {
          var db = req.result;
          db.onversionchange = function () {
            db.close();
            _idbPromise = null;
          };
          resolve(db);
        };
        req.onerror = function () {
          _idbPromise = null;
          resolve(null);
        };
      } catch (_e) {
        resolve(null);
      }
    });
    return _idbPromise;
  }

  function idbGetAll(storeName) {
    return openOfflineDb().then(function (db) {
      if (!db || !db.objectStoreNames.contains(storeName)) return [];
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readonly');
          var req = tx.objectStore(storeName).getAll();
          req.onsuccess = function () { resolve(Array.isArray(req.result) ? req.result : []); };
          req.onerror = function () { resolve([]); };
        } catch (_e) {
          resolve([]);
        }
      });
    });
  }

  function idbReplaceStore(storeName, items) {
    return openOfflineDb().then(function (db) {
      if (!db || !db.objectStoreNames.contains(storeName)) return;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          var store = tx.objectStore(storeName);
          store.clear();
          (items || []).forEach(function (item) {
            if (item && typeof item === 'object') {
              try { store.put(item); } catch (_err) {}
            }
          });
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
          tx.onabort = function () { resolve(); };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function buildMessageStoreSnapshot() {
    var rows = [];
    Object.keys(state.chats || {}).forEach(function (cid) {
      var list = state.chats[cid];
      if (Array.isArray(list)) {
        rows.push({ threadKey: 'chat:' + cid, kind: 'chat', threadId: cid, items: list.slice() });
      }
    });
    (state.dms || []).forEach(function (dm) {
      if (dm && dm.id) {
        rows.push({ threadKey: 'dm:' + dm.id, kind: 'dm', threadId: dm.id, thread: Object.assign({}, dm) });
      }
    });
    (state.groups || []).forEach(function (grp) {
      if (grp && grp.id) {
        rows.push({ threadKey: 'group:' + grp.id, kind: 'group', threadId: grp.id, thread: Object.assign({}, grp) });
      }
    });
    return rows;
  }

  function syncStateToIndexedDb() {
    var profileRecord = state.currentUser && !state.currentUser.isGuest
      ? [{
          id: 'current',
          uid: state.currentUser.uid,
          authToken: state.authToken || '',
          user: Object.assign({}, state.currentUser),
          checkin: Object.assign({}, state.checkin || { streak: 0, lastDate: '' }),
          claimedEvents: (state.claimedEvents || []).slice(),
          unlockedChars: (state.unlockedChars || []).slice(),
          inventory: (state.inventory || []).slice(),
          xpBoostCharges: Number(state.xpBoostCharges) || 0,
          updatedAt: Date.now()
        }]
      : [];
    var charSnapshot = (state.characters || []).map(function (c) { return Object.assign({}, c); });
    var msgSnapshot = buildMessageStoreSnapshot();
    var queueSnapshot = (state.syncQueue || []).map(function (q) { return Object.assign({}, q); });
    var conflictSnapshot = (state.conflicts || []).map(function (cf) { return Object.assign({}, cf); });

    _idbWriteChain = _idbWriteChain.then(function () {
      return Promise.all([
        idbReplaceStore('profiles', profileRecord),
        idbReplaceStore('characters', charSnapshot),
        idbReplaceStore('messages', msgSnapshot),
        idbReplaceStore('syncQueue', queueSnapshot),
        idbReplaceStore('conflicts', conflictSnapshot)
      ]);
    }).catch(function () {});
    return _idbWriteChain;
  }

  function clearPrivateIndexedDbOnLogout() {
    var publicChars = (state.characters || []).filter(function (c) {
      return c && (!c.status || c.status === 'published') && !c.isPrivate;
    });
    _idbWriteChain = _idbWriteChain.then(function () {
      return Promise.all([
        idbReplaceStore('profiles', []),
        idbReplaceStore('messages', []),
        idbReplaceStore('syncQueue', []),
        idbReplaceStore('conflicts', []),
        idbReplaceStore('characters', publicChars)
      ]);
    }).catch(function () {});
    return _idbWriteChain;
  }

  function isSyncableServerSession() {
    var u = state.currentUser;
    return Boolean(isHttpOrigin() && state.authToken && u && !u.isGuest && u.authSource !== 'local_web');
  }

  function hasPendingOrConflictEntity(entityType, entityId) {
    var qHit = (state.syncQueue || []).some(function (op) {
      return op.entityType === entityType && (!entityId || op.entityId === entityId);
    });
    if (qHit) return true;
    return (state.conflicts || []).some(function (cf) {
      return cf.entityType === entityType && (!entityId || cf.entityId === entityId);
    });
  }

  function getEntitySyncInfo(entityType, entityId) {
    var cf = (state.conflicts || []).find(function (item) {
      return item.entityType === entityType && (!entityId || item.entityId === entityId);
    });
    if (cf) return { status: 'conflict', conflict: cf };
    var op = (state.syncQueue || []).find(function (item) {
      return item.entityType === entityType && (!entityId || item.entityId === entityId);
    });
    if (op) return { status: op.status === 'error' ? 'error' : 'pending', op: op };
    return null;
  }

  function renderEntitySyncBadgeHtml(entityType, entityId, fallbackStatus) {
    var info = getEntitySyncInfo(entityType, entityId);
    if (info && info.status === 'conflict') {
      return '<button type="button" class="sync-badge sync-badge--conflict" data-open-conflict="' + escapeHtml(info.conflict.conflictId) + '">Xung đột · Chọn bản</button>';
    }
    if (info && info.status === 'error') {
      return '<button type="button" class="sync-badge sync-badge--error" data-retry-sync-op="' + escapeHtml(info.op.opId) + '">Lỗi · Thử lại</button>';
    }
    if ((info && info.status === 'pending') || fallbackStatus === 'pending') {
      return '<span class="sync-badge sync-badge--pending">Chờ đồng bộ</span>';
    }
    if (fallbackStatus === 'error') {
      return '<span class="sync-badge sync-badge--error">Lỗi đồng bộ</span>';
    }
    return '';
  }

  function renderSyncStatusBar() {
    if (typeof document === 'undefined') return;
    var bar = document.getElementById('sync-status-bar');
    if (!bar) return;
    var q = state.syncQueue || [];
    var conflicts = state.conflicts || [];
    if (!q.length && !conflicts.length && !state.isFlushingSync) {
      bar.classList.add('hidden');
      bar.classList.remove('is-error');
      return;
    }
    var errCount = q.filter(function (op) { return op.status === 'error'; }).length;
    var pendingCount = q.length;
    var conflictCount = conflicts.length;
    var textEl = document.getElementById('sync-status-text');
    var retryBtn = document.getElementById('sync-retry-btn');
    var conflictBtn = document.getElementById('sync-conflict-btn');
    var parts = [];
    if (state.isFlushingSync) {
      parts.push('Đang đồng bộ dữ liệu lên máy chủ...');
    } else if (pendingCount > 0) {
      parts.push('Chờ đồng bộ (' + pendingCount + ' mục)');
    }
    if (errCount > 0) parts.push('Lỗi đồng bộ (' + errCount + ' mục)');
    if (conflictCount > 0) parts.push('Xung đột giữa 2 máy (' + conflictCount + ' mục)');
    if (textEl) textEl.textContent = parts.join(' · ') || 'Chờ đồng bộ';
    bar.classList.remove('hidden');
    bar.classList.toggle('is-error', errCount > 0 || conflictCount > 0);
    if (retryBtn) {
      retryBtn.classList.toggle('hidden', errCount === 0 && (isOffline() || pendingCount === 0));
      retryBtn.disabled = Boolean(state.isFlushingSync || isOffline());
    }
    if (conflictBtn) {
      conflictBtn.classList.toggle('hidden', conflictCount === 0);
    }
  }

  function enqueueSyncOp(spec) {
    var op = Object.assign({
      opId: uid('op'),
      createdAt: Date.now(),
      status: 'pending',
      retryCount: 0,
      lastError: '',
      forceOverwrite: false
    }, spec || {});
    if (!Array.isArray(state.syncQueue)) state.syncQueue = [];
    state.syncQueue.push(op);
    persistAll();
    return op;
  }

  function formatConflictSnapshotHtml(entityType, dataObj) {
    var d = dataObj || {};
    var timeStr = d.updatedAt ? String(d.updatedAt).slice(0, 19).replace('T', ' ') : 'Chưa rõ';
    if (entityType === 'profile') {
      return (
        '<div class="stack-sm">' +
        '<div><strong>Tên:</strong> ' + escapeHtml(d.displayName || '—') + '</div>' +
        '<div><strong>Tiểu sử:</strong> ' + escapeHtml(d.bio || 'Chưa có') + '</div>' +
        '<div class="meta-line">Cập nhật: ' + escapeHtml(timeStr) + '</div>' +
        '</div>'
      );
    }
    return (
      '<div class="stack-sm">' +
      '<div><strong>Tên:</strong> ' + escapeHtml(d.name || '—') + '</div>' +
      '<div><strong>Mô tả:</strong> ' + escapeHtml(d.shortDescription || '—') + '</div>' +
      '<div><strong>Tính cách:</strong> ' + escapeHtml((d.personality || '—').slice(0, 140)) + '</div>' +
      '<div class="meta-line">Cập nhật: ' + escapeHtml(timeStr) + '</div>' +
      '</div>'
    );
  }

  function openConflictResolutionModal(conflict) {
    if (!conflict) return;
    var labelTitle = conflict.entityType === 'profile' ? 'Xung đột dữ liệu Hồ sơ' : 'Xung đột dữ liệu Nhân vật';
    openGenericModal(
      labelTitle + ' — Chọn bản muốn giữ',
      '<div class="stack-sm">' +
      '<div class="card-soft">Dữ liệu <strong>' + escapeHtml(conflict.label || conflict.entityId) + '</strong> đã được chỉnh sửa trên thiết bị khác trong lúc bạn ngoại tuyến. Hệ thống không tự ý ghi đè.</div>' +
      '<div class="conflict-grid">' +
      '<div class="conflict-card conflict-card--local stack-sm">' +
      '<strong>Bản trên máy này</strong>' +
      formatConflictSnapshotHtml(conflict.entityType, conflict.localData) +
      '</div>' +
      '<div class="conflict-card stack-sm">' +
      '<strong>Bản trên máy chủ</strong>' +
      formatConflictSnapshotHtml(conflict.entityType, conflict.serverData) +
      '</div></div></div>',
      '<button type="button" class="btn btn-sm" id="conflict-keep-server-btn" data-resolve-conflict="' + escapeHtml(conflict.conflictId) + '" data-choice="server">Giữ bản trên máy chủ</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="conflict-keep-local-btn" data-resolve-conflict="' + escapeHtml(conflict.conflictId) + '" data-choice="local">Giữ bản trên máy này</button>'
    );
  }

  function resolveConflictChoice(conflictId, choice) {
    var idx = (state.conflicts || []).findIndex(function (c) { return c.conflictId === conflictId; });
    if (idx === -1) return;
    var cf = state.conflicts[idx];
    state.conflicts.splice(idx, 1);

    if (choice === 'server') {
      if (cf.entityType === 'profile' && cf.serverData) {
        state.currentUser = Object.assign({}, state.currentUser, {
          displayName: cf.serverData.displayName || state.currentUser.displayName,
          bio: typeof cf.serverData.bio === 'string' ? cf.serverData.bio : state.currentUser.bio,
          avatarUrl: cf.serverData.avatarUrl || state.currentUser.avatarUrl,
          updatedAt: cf.serverUpdatedAt || cf.serverData.updatedAt || new Date().toISOString(),
          serverUpdatedAt: cf.serverUpdatedAt || cf.serverData.updatedAt || ''
        });
      } else if (cf.entityType === 'character' && cf.serverData) {
        var cIdx = state.characters.findIndex(function (c) { return c.id === cf.entityId; });
        if (cIdx !== -1) {
          state.characters[cIdx] = Object.assign({}, state.characters[cIdx], cf.serverData, {
            serverUpdatedAt: cf.serverUpdatedAt || cf.serverData.updatedAt || ''
          });
        } else {
          state.characters.unshift(Object.assign({}, cf.serverData, {
            serverUpdatedAt: cf.serverUpdatedAt || cf.serverData.updatedAt || ''
          }));
        }
      }
      persistAll();
      closeModal('generic-modal');
      toast('Đã giữ bản trên máy chủ và cập nhật dữ liệu.', 'success');
      renderAll();
      if ((state.conflicts || []).length > 0) {
        openConflictResolutionModal(state.conflicts[0]);
      }
      return;
    }

    // Choice === 'local': re-enqueue with forceOverwrite + serverUpdatedAt and flush
    enqueueSyncOp({
      opId: uid('op'),
      type: cf.opType || (cf.entityType === 'profile' ? 'profile_update' : 'character_update'),
      entityType: cf.entityType,
      entityId: cf.entityId,
      label: cf.label || 'Ghi đè bản trên máy chủ',
      payload: cf.localData,
      baseUpdatedAt: cf.serverUpdatedAt || '',
      forceOverwrite: true
    });
    closeModal('generic-modal');
    persistAll();
    renderAll();
    if (!isOffline()) {
      flushSyncQueue({ retryErrors: true });
    } else {
      toast('Đã chọn giữ bản trên máy này — Chờ đồng bộ.', 'success');
    }
  }

  function openSyncQueueModal() {
    var q = state.syncQueue || [];
    var conflicts = state.conflicts || [];
    var rowsHtml = '';
    if (conflicts.length) {
      rowsHtml += conflicts.map(function (cf) {
        return (
          '<div class="sync-queue-row">' +
          '<div class="min-w-0"><strong>' + escapeHtml(cf.label || cf.entityId) + '</strong>' +
          '<div class="meta-line">Xung đột sửa trên 2 máy — cần bạn chọn bản muốn giữ</div></div>' +
          '<button type="button" class="btn btn-primary btn-sm shrink-0" data-open-conflict="' + escapeHtml(cf.conflictId) + '">Chọn bản</button>' +
          '</div>'
        );
      }).join('');
    }
    if (q.length) {
      rowsHtml += q.map(function (op) {
        var statusBadge = op.status === 'error'
          ? '<span class="sync-badge sync-badge--error">Lỗi</span>'
          : (op.status === 'syncing'
            ? '<span class="sync-badge sync-badge--pending">Đang gửi</span>'
            : '<span class="sync-badge sync-badge--pending">Chờ đồng bộ</span>');
        return (
          '<div class="sync-queue-row">' +
          '<div class="min-w-0"><div class="row"><strong>' + escapeHtml(op.label || op.type) + '</strong>' + statusBadge + '</div>' +
          (op.lastError ? '<div class="meta-line">' + escapeHtml(op.lastError) + '</div>' : '') + '</div>' +
          '<div class="row shrink-0">' +
          '<button type="button" class="btn btn-sm" data-retry-sync-op="' + escapeHtml(op.opId) + '"' + (isOffline() ? ' disabled' : '') + '>Thử lại</button>' +
          '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle" data-drop-sync-op="' + escapeHtml(op.opId) + '">Xóa</button>' +
          '</div></div>'
        );
      }).join('');
    }
    if (!rowsHtml) {
      rowsHtml = '<div class="empty-state">Tất cả thay đổi đã được đồng bộ lên máy chủ.</div>';
    }
    openGenericModal(
      'Hàng đợi đồng bộ ngoại tuyến',
      '<div class="stack-sm">' + rowsHtml + '</div>',
      '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Đóng</button>' +
      (q.length ? '<button type="button" class="btn btn-primary btn-sm" id="modal-retry-all-sync-btn"' + (isOffline() ? ' disabled' : '') + '>Đồng bộ tất cả ngay</button>' : '')
    );
  }

  function advanceEntityBaseTimestamp(entityType, entityId, newServerUpdatedAt) {
    if (!newServerUpdatedAt) return;
    (state.syncQueue || []).forEach(function (nextOp) {
      if (nextOp.entityType === entityType && nextOp.entityId === entityId) {
        nextOp.baseUpdatedAt = newServerUpdatedAt;
      }
    });
  }

  async function flushSyncQueue(opts) {
    if (state.isFlushingSync || isOffline() || !isSyncableServerSession()) {
      renderSyncStatusBar();
      return { syncedCount: 0 };
    }
    var ordered = (state.syncQueue || []).slice().sort(function (a, b) {
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
    if (!ordered.length) {
      renderSyncStatusBar();
      return { syncedCount: 0 };
    }
    var retryErrors = Boolean(opts && opts.retryErrors);
    var onlyOpId = opts && opts.onlyOpId ? String(opts.onlyOpId) : '';
    var targets = ordered.filter(function (op) {
      if (onlyOpId) return op.opId === onlyOpId;
      return op.status !== 'error' || retryErrors;
    });
    if (!targets.length) {
      renderSyncStatusBar();
      return { syncedCount: 0 };
    }

    state.isFlushingSync = true;
    renderSyncStatusBar();
    var syncedCount = 0;
    var openedConflict = false;

    try {
      for (var i = 0; i < targets.length; i++) {
        if (isOffline()) break;
        var op = targets[i];
        var liveIdx = state.syncQueue.findIndex(function (x) { return x.opId === op.opId; });
        if (liveIdx === -1) continue;
        var curOp = state.syncQueue[liveIdx];
        curOp.status = 'syncing';
        curOp.lastError = '';
        renderSyncStatusBar();

        try {
          if (curOp.type === 'profile_update') {
            var pRes = await apiFetch('/api/auth/sync-profile', {
              method: 'POST',
              body: JSON.stringify({
                opId: curOp.opId,
                displayName: curOp.payload && curOp.payload.displayName,
                bio: curOp.payload && typeof curOp.payload.bio === 'string' ? curOp.payload.bio : '',
                avatarUrl: curOp.payload && typeof curOp.payload.avatarUrl === 'string' ? curOp.payload.avatarUrl : '',
                baseUpdatedAt: curOp.baseUpdatedAt || '',
                forceOverwrite: Boolean(curOp.forceOverwrite)
              })
            });
            state.syncQueue = state.syncQueue.filter(function (x) { return x.opId !== curOp.opId; });
            if (pRes && pRes.user) {
              var srvProfileTs = pRes.user.updatedAt || pRes.user.serverUpdatedAt || new Date().toISOString();
              advanceEntityBaseTimestamp('profile', curOp.entityId, srvProfileTs);
              applyServerUser(pRes.user, { allowProfileOverwrite: true });
            }
            syncedCount++;
          } else if (curOp.type === 'character_create' || curOp.type === 'character_update') {
            var cRes = await apiFetch('/api/sync/characters', {
              method: 'POST',
              body: JSON.stringify({
                opId: curOp.opId,
                character: curOp.payload,
                baseUpdatedAt: curOp.baseUpdatedAt || '',
                forceOverwrite: Boolean(curOp.forceOverwrite)
              })
            });
            state.syncQueue = state.syncQueue.filter(function (x) { return x.opId !== curOp.opId; });
            if (cRes && cRes.character) {
              var srvCharTs = cRes.character.serverUpdatedAt || cRes.character.updatedAt || new Date().toISOString();
              advanceEntityBaseTimestamp('character', curOp.entityId, srvCharTs);
              var chIdx = state.characters.findIndex(function (c) { return c.id === cRes.character.id; });
              if (chIdx !== -1) {
                state.characters[chIdx] = Object.assign({}, state.characters[chIdx], cRes.character, {
                  updatedAt: srvCharTs,
                  serverUpdatedAt: srvCharTs
                });
              }
            }
            syncedCount++;
          } else if (curOp.type === 'message_send') {
            await apiFetch('/api/sync/messages', {
              method: 'POST',
              body: JSON.stringify({
                opId: curOp.opId,
                threadType: curOp.threadType,
                threadId: curOp.threadId,
                threadName: curOp.threadName,
                message: curOp.payload
              })
            });
            state.syncQueue = state.syncQueue.filter(function (x) { return x.opId !== curOp.opId; });
            var listSrc = curOp.threadType === 'group' ? state.groups : state.dms;
            var th = (listSrc || []).find(function (t) { return t.id === curOp.threadId; });
            if (th && Array.isArray(th.messages)) {
              var msgItem = th.messages.find(function (m) { return m.id === curOp.entityId; });
              if (msgItem) msgItem.syncStatus = 'synced';
            }
            syncedCount++;
          } else {
            state.syncQueue = state.syncQueue.filter(function (x) { return x.opId !== curOp.opId; });
          }
          persistAll();
        } catch (err) {
          if (err && err.status === 409 && err.data && err.data.conflict) {
            state.syncQueue = state.syncQueue.filter(function (x) { return x.opId !== curOp.opId; });
            var conflictObj = {
              conflictId: uid('cnf'),
              opId: curOp.opId,
              opType: curOp.type,
              entityType: err.data.entityType || curOp.entityType,
              entityId: err.data.entityId || curOp.entityId,
              label: curOp.label || curOp.entityId,
              localData: curOp.payload || {},
              serverData: err.data.serverData || {},
              serverUpdatedAt: err.data.serverUpdatedAt || '',
              createdAt: Date.now()
            };
            state.conflicts = (state.conflicts || []).filter(function (existingCf) {
              return !(existingCf.entityType === conflictObj.entityType && existingCf.entityId === conflictObj.entityId);
            });
            state.conflicts.push(conflictObj);
            persistAll();
            if (!openedConflict) {
              openedConflict = true;
              openConflictResolutionModal(conflictObj);
            }
            continue;
          }
          curOp.status = 'error';
          curOp.retryCount = (curOp.retryCount || 0) + 1;
          curOp.lastError = (err && err.message) || 'Lỗi đồng bộ với máy chủ';
          persistAll();
          if (err && err.status === 401) {
            toast('Phiên đăng nhập hết hạn, vui lòng đăng nhập lại để đồng bộ.', 'error');
          }
          break;
        }
      }
    } finally {
      state.isFlushingSync = false;
      persistAll();
      renderAll();
      if (syncedCount > 0 && (state.syncQueue || []).length === 0 && (state.conflicts || []).length === 0) {
        toast('Đã đồng bộ xong ' + syncedCount + ' thay đổi lên máy chủ.', 'success');
      }
    }
    return { syncedCount: syncedCount };
  }

  async function hydrateOfflineDb() {
    try {
      var results = await Promise.all([
        idbGetAll('profiles'),
        idbGetAll('characters'),
        idbGetAll('messages'),
        idbGetAll('syncQueue'),
        idbGetAll('conflicts')
      ]);
      var profiles = results[0] || [];
      var chars = results[1] || [];
      var msgRecords = results[2] || [];
      var idbQueue = results[3] || [];
      var idbConflicts = results[4] || [];

      if (idbQueue.length && !(state.syncQueue || []).length) {
        state.syncQueue = idbQueue;
      } else if (idbQueue.length && (state.syncQueue || []).length) {
        var seenOp = {};
        state.syncQueue.forEach(function (o) { seenOp[o.opId] = true; });
        idbQueue.forEach(function (o) { if (o && o.opId && !seenOp[o.opId]) state.syncQueue.push(o); });
      }
      if (idbConflicts.length && !(state.conflicts || []).length) {
        state.conflicts = idbConflicts;
      }

      var curProfRec = profiles.find(function (p) { return p && p.id === 'current' && p.user; });
      if (curProfRec && curProfRec.user) {
        if ((!state.authToken && curProfRec.authToken) || (state.currentUser && state.currentUser.isGuest)) {
          if (curProfRec.authToken) setAuthToken(curProfRec.authToken);
          state.currentUser = Object.assign({}, guestAccount, curProfRec.user, { isGuest: false });
          if (curProfRec.checkin) state.checkin = curProfRec.checkin;
          if (Array.isArray(curProfRec.claimedEvents)) state.claimedEvents = curProfRec.claimedEvents;
          if (Array.isArray(curProfRec.unlockedChars)) state.unlockedChars = curProfRec.unlockedChars;
          if (Array.isArray(curProfRec.inventory)) state.inventory = curProfRec.inventory;
          if (typeof curProfRec.xpBoostCharges === 'number') state.xpBoostCharges = curProfRec.xpBoostCharges;
        }
      }

      if (chars.length) {
        var charById = {};
        (state.characters || []).forEach(function (c) { if (c && c.id) charById[c.id] = c; });
        chars.forEach(function (idbCh) {
          if (!idbCh || !idbCh.id) return;
          if (!charById[idbCh.id] || hasPendingOrConflictEntity('character', idbCh.id)) {
            charById[idbCh.id] = Object.assign({}, charById[idbCh.id] || {}, idbCh);
          }
        });
        state.characters = Object.keys(charById).map(function (k) { return charById[k]; });
      }

      if (msgRecords.length) {
        msgRecords.forEach(function (rec) {
          if (!rec) return;
          if (rec.kind === 'chat' && rec.threadId && Array.isArray(rec.items)) {
            if (!state.chats[rec.threadId] || !state.chats[rec.threadId].length) {
              state.chats[rec.threadId] = rec.items;
            }
          } else if (rec.kind === 'dm' && rec.thread && rec.thread.id) {
            if (!state.dms.some(function (d) { return d.id === rec.thread.id; })) {
              state.dms.push(rec.thread);
            }
          } else if (rec.kind === 'group' && rec.thread && rec.thread.id) {
            if (!state.groups.some(function (g) { return g.id === rec.thread.id; })) {
              state.groups.push(rec.thread);
            }
          }
        });
      }
      state.idbReady = true;
      renderAll();
      if (!isOffline() && isSyncableServerSession() && (state.syncQueue || []).length > 0) {
        flushSyncQueue();
      }
    } catch (_e) {
      state.idbReady = true;
    }
  }

  var deferredPwaPrompt = null;

  function isOffline() {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  }

  function isStandalonePwa() {
    try {
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
        return true;
      }
      if (typeof navigator !== 'undefined' && navigator.standalone === true) {
        return true;
      }
    } catch (_e) {}
    return false;
  }

  function isIosDevice() {
    try {
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent : '').toLowerCase();
      return /iphone|ipad|ipod/.test(ua);
    } catch (_e) {
      return false;
    }
  }

  function updateInstallButtonsUi() {
    var installed = isStandalonePwa();
    document.querySelectorAll('.pwa-install-btn').forEach(function (btn) {
      btn.classList.toggle('hidden', installed);
    });
  }

  function updateConnectivityUi() {
    var offline = isOffline();
    var banner = document.getElementById('offline-banner');
    if (banner) {
      banner.classList.toggle('hidden', !offline);
    }
    var sendBtn = document.getElementById('chat-send-btn');
    if (sendBtn) {
      sendBtn.disabled = Boolean(state.isSendingChat || offline);
      sendBtn.title = offline ? 'Đang ngoại tuyến — không thể gửi chat AI' : 'Gửi tin nhắn';
      sendBtn.setAttribute('aria-label', offline ? 'Đang ngoại tuyến' : (state.isSendingChat ? 'Đang gửi' : 'Gửi'));
    }
    var continueBtn = document.getElementById('chat-continue-btn');
    if (continueBtn) continueBtn.disabled = Boolean(state.isSendingChat || offline);
    var aiSuggestChip = document.getElementById('chat-ai-suggest-chip');
    if (aiSuggestChip) aiSuggestChip.disabled = offline;
    var suggestBtn = document.getElementById('chat-suggest-btn');
    if (suggestBtn) suggestBtn.disabled = offline;
    var regenBtn = document.getElementById('chat-regen-btn');
    if (regenBtn) regenBtn.disabled = Boolean(state.isSendingChat || offline);
    var msgInput = document.getElementById('chat-message-input');
    if (msgInput) {
      msgInput.placeholder = offline ? 'Đang ngoại tuyến — chỉ xem lại tin nhắn đã tải' : 'Nhắn tin với nhân vật...';
    }
  }

  async function triggerPwaInstall() {
    if (isStandalonePwa()) {
      updateInstallButtonsUi();
      toast('Ứng dụng đã được cài đặt trên thiết bị.', 'success');
      return;
    }
    if (deferredPwaPrompt) {
      try {
        await deferredPwaPrompt.prompt();
        var choice = await deferredPwaPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredPwaPrompt = null;
          toast('Đã cài đặt ứng dụng Sublime!', 'success');
          updateInstallButtonsUi();
        }
      } catch (_e) {
        toast('Không thể mở hộp thoại cài đặt lúc này.', 'error');
      }
      return;
    }
    if (isIosDevice()) {
      openGenericModal(
        'Cài đặt ứng dụng Sublime',
        '<p class="no-margin">1. Nhấn nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ Safari.<br />2. Cuộn xuống và chọn <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong>.</p>',
        '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đã hiểu</button>'
      );
      return;
    }
    openGenericModal(
      'Cài đặt ứng dụng Sublime',
      '<p class="no-margin">Nhấn biểu tượng <strong>Cài đặt</strong> trên thanh địa chỉ trình duyệt (Chrome/Edge) hoặc mở menu trình duyệt (⋮) → <strong>Cài đặt ứng dụng</strong> / <strong>Thêm vào màn hình chính</strong>.</p>',
      '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đã hiểu</button>'
    );
  }

  function clearPrivateDeviceDataOnLogout() {
    var privateKeys = [
      STORAGE_KEYS.token,
      STORAGE_KEYS.user,
      STORAGE_KEYS.chats,
      STORAGE_KEYS.memories,
      STORAGE_KEYS.likes,
      STORAGE_KEYS.saves,
      STORAGE_KEYS.follows,
      STORAGE_KEYS.unlocked,
      STORAGE_KEYS.missions,
      STORAGE_KEYS.txs,
      STORAGE_KEYS.notifications,
      STORAGE_KEYS.dms,
      STORAGE_KEYS.groups,
      STORAGE_KEYS.votedCouples,
      STORAGE_KEYS.reports,
      STORAGE_KEYS.tickets,
      STORAGE_KEYS.diaries,
      STORAGE_KEYS.affection,
      STORAGE_KEYS.inventory,
      STORAGE_KEYS.claimedEvents,
      STORAGE_KEYS.checkin,
      STORAGE_KEYS.personas,
      STORAGE_KEYS.activePersonaId,
      STORAGE_KEYS.xpBoostCharges,
      STORAGE_KEYS.pendingRefCode,
      STORAGE_KEYS.syncQueue,
      STORAGE_KEYS.conflicts
    ];
    try {
      privateKeys.forEach(function (k) {
        if (k) localStorage.removeItem(k);
      });
      // Strip private/draft characters and reset user directory to public stubs only
      var publicChars = (state.characters || []).filter(function (c) {
        return c && (!c.status || c.status === 'published') && !c.isPrivate;
      });
      state.characters = publicChars;
      writeJson(STORAGE_KEYS.chars, publicChars);
      state.users = SEED_USERS.map(function (u) {
        return {
          uid: u.uid,
          displayName: u.displayName,
          bio: u.bio,
          avatarUrl: u.avatarUrl,
          tier: u.tier,
          staffRole: u.staffRole,
          level: u.level
        };
      });
      writeJson(STORAGE_KEYS.users, state.users);
    } catch (_e) {}

    setAuthToken('');
    state.currentUser = Object.assign({}, guestAccount);
    state.chats = {};
    state.chatMemories = {};
    state.chatQuickReplies = {};
    state.likes = [];
    state.saves = [];
    state.follows = [];
    state.unlockedChars = [];
    state.missions = SEED_MISSIONS.map(function (m) { return Object.assign({}, m); });
    state.transactions = [];
    state.notifications = [];
    state.dms = [];
    state.groups = [];
    state.votedCouples = [];
    state.reports = [];
    state.tickets = [];
    state.diaries = {};
    state.affection = {};
    state.inventory = [];
    state.claimedEvents = [];
    state.checkin = { streak: 0, lastDate: '' };
    state.personas = [];
    state.activePersonaId = '';
    state.xpBoostCharges = 0;
    state.syncQueue = [];
    state.conflicts = [];
    state.isFlushingSync = false;
    state.adminBots = [];
    state.adminOtpLogs = [];
    state.adminApiKeys = [];
    state.adminChatModules = [];
    state.adminVipOrders = [];
    state.myVipOrders = [];
    if (typeof clearPrivateIndexedDbOnLogout === 'function') clearPrivateIndexedDbOnLogout();
    if (typeof renderSyncStatusBar === 'function') renderSyncStatusBar();

    try {
      if (typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_PRIVATE_CACHES' });
      }
      if (typeof caches !== 'undefined' && caches.keys) {
        caches.keys().then(function (names) {
          names.forEach(function (name) {
            if (name.indexOf('sublime-public-data') === 0) {
              caches.delete(name).catch(function () {});
            }
          });
        }).catch(function () {});
      }
      if (typeof window !== 'undefined' && typeof window.__sublimeFirebaseSignOut === 'function') {
        Promise.resolve(window.__sublimeFirebaseSignOut()).catch(function () {});
      }
    } catch (_e) {}
  }

  function initPwaSupport() {
    updateConnectivityUi();
    updateInstallButtonsUi();

    document.querySelectorAll('.pwa-install-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.id === 'mobile-menu-install-btn') closeModal('mobile-menu-modal');
        triggerPwaInstall();
      });
    });

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPwaPrompt = e;
      updateInstallButtonsUi();
    });

    window.addEventListener('appinstalled', function () {
      deferredPwaPrompt = null;
      updateInstallButtonsUi();
      toast('Đã cài đặt ứng dụng Sublime!', 'success');
    });

    var syncRetryBtn = document.getElementById('sync-retry-btn');
    if (syncRetryBtn) syncRetryBtn.addEventListener('click', function () { flushSyncQueue({ retryErrors: true }); });
    var syncConflictBtn = document.getElementById('sync-conflict-btn');
    if (syncConflictBtn) {
      syncConflictBtn.addEventListener('click', function () {
        if ((state.conflicts || []).length) openConflictResolutionModal(state.conflicts[0]);
      });
    }
    var syncQueueBtn = document.getElementById('sync-queue-btn');
    if (syncQueueBtn) syncQueueBtn.addEventListener('click', openSyncQueueModal);
    renderSyncStatusBar();

    window.addEventListener('online', function () {
      updateConnectivityUi();
      renderSyncStatusBar();
      toast('Đã kết nối mạng trở lại. Đang kiểm tra đồng bộ...', 'success');
      syncServerSession();
    });

    window.addEventListener('offline', function () {
      state.serverOnline = false;
      updateConnectivityUi();
      renderSyncStatusBar();
      toast('Đang ngoại tuyến. Bạn vẫn có thể xem, sửa hồ sơ, tạo nhân vật và gửi tin nhắn để chờ đồng bộ.', 'error');
    });

    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      typeof location !== 'undefined' &&
      /^https?:$/i.test(location.protocol)
    ) {
      var regFn = function () {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
      };
      if (document.readyState === 'complete') {
        regFn();
      } else {
        window.addEventListener('load', regFn, { once: true });
      }
    }
  }

  function isLocalDemoAccount() {
    var u = state.currentUser;
    if (!u || u.isGuest) return false;
    return u.authSource === 'local_web' || !isHttpOrigin() || !state.authToken;
  }

  function isAdminCaller() {
    if (!isHttpOrigin() || !state.authToken) return false;
    var u = state.currentUser;
    if (!u || u.isGuest || u.authSource === 'local_web') return false;
    var r = u.staffRole ? u.staffRole : 'none';
    return (STAFF_RANK[r] || 0) >= STAFF_RANK.moderator;
  }

  function isVipUser() {
    var t = state.currentUser && state.currentUser.tier ? state.currentUser.tier : 'user';
    return t === 'vip' || t === 'vip_creator' || isAdminCaller();
  }

  function getChar(id) {
    return state.characters.find(function (c) { return c.id === id; }) || null;
  }

  function getAffectionInfo(charId) {
    var score = Number(state.affection[charId] || 15);
    var stage = score >= 350 ? 'Tri kỷ sâu sắc' : score >= 200 ? 'Thân thiết' : score >= 90 ? 'Bạn bè' : 'Người quen';
    return { score: score, stage: stage };
  }

  function bumpAffection(charId, delta) {
    var cur = Number(state.affection[charId] || 15);
    state.affection[charId] = Math.max(0, Math.min(500, cur + delta));
  }

  function addTransaction(currency, type, amount, note) {
    state.transactions.unshift({
      id: uid('tx'),
      currency: currency,
      type: type,
      amount: amount,
      note: note,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    if (state.transactions.length > 80) state.transactions.length = 80;
  }

  function getLocalDateKey() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function getActivePersona() {
    if (!state.activePersonaId) return null;
    return (state.personas || []).find(function (p) { return p.id === state.activePersonaId; }) || null;
  }

  function getEventProgress(ev) {
    var target = Math.max(1, Number(ev && ev.targetCount) || 1);
    var cur = 0;
    var uidCur = (state.currentUser && state.currentUser.uid) || 'guest-local';
    if (ev.metricType === 'html_chars') {
      cur = state.characters.filter(function (c) {
        return c.type === 'html' && (c.authorId === uidCur || (state.currentUser.isGuest && c.authorId === 'guest-local'));
      }).length;
    } else if (ev.metricType === 'likes') {
      cur = (state.likes || []).length;
    } else {
      Object.keys(state.chats || {}).forEach(function (cid) {
        var list = getChatMessages(cid);
        cur += list.filter(function (m) { return m && m.role === 'user'; }).length;
      });
    }
    var pct = Math.min(100, Math.round((cur / target) * 100));
    return { current: Math.min(cur, target), raw: cur, target: target, pct: pct, ready: cur >= target };
  }

  function getDaysRemainingText(endsAt) {
    if (!endsAt) return 'Đang diễn ra';
    var end = new Date(endsAt + 'T23:59:59');
    if (isNaN(end.getTime())) return 'Hạn ' + endsAt;
    var diffMs = end.getTime() - Date.now();
    var days = Math.ceil(diffMs / 86400000);
    if (days < 0) return 'Đã kết thúc';
    if (days === 0) return 'Hôm nay hết hạn';
    return 'Còn ' + days + ' ngày';
  }

  function requireServerWalletSession(actionLabel) {
    if (isOffline()) {
      toast('Đang ngoại tuyến. Tính năng ' + (actionLabel || 'Xu / Kim cương') + ' cần kết nối mạng.', 'error');
      return false;
    }
    if (!isHttpOrigin()) return true;
    if (!state.authToken || !state.currentUser || state.currentUser.isGuest || isLocalDemoAccount()) {
      toast('Vui lòng đăng nhập tài khoản máy chủ để ' + (actionLabel || 'nhận hoặc sử dụng Xu / Kim cương') + '.', 'error');
      openModal('auth-modal');
      return false;
    }
    return true;
  }

  function syncLocalAuthUserSnapshot(userObj) {
    if (!userObj || !userObj.email || userObj.isGuest) return;
    var emailKey = String(userObj.email).trim().toLowerCase();
    var map = getLocalAuthMap();
    if (!map[emailKey] || !map[emailKey].user) return;
    map[emailKey].user = Object.assign({}, map[emailKey].user, {
      displayName: userObj.displayName || map[emailKey].user.displayName,
      bio: typeof userObj.bio === 'string' ? userObj.bio : (map[emailKey].user.bio || ''),
      avatarUrl: typeof userObj.avatarUrl === 'string' ? userObj.avatarUrl : (map[emailKey].user.avatarUrl || ''),
      gems: typeof userObj.gems === 'number' ? userObj.gems : map[emailKey].user.gems,
      coins: typeof userObj.coins === 'number' ? userObj.coins : map[emailKey].user.coins,
      level: typeof userObj.level === 'number' ? userObj.level : map[emailKey].user.level,
      xp: typeof userObj.xp === 'number' ? userObj.xp : map[emailKey].user.xp,
      claimedLevelRewards: Array.isArray(userObj.claimedLevelRewards) ? userObj.claimedLevelRewards : map[emailKey].user.claimedLevelRewards,
      badges: Array.isArray(userObj.badges) ? userObj.badges : map[emailKey].user.badges,
      tier: userObj.tier || map[emailKey].user.tier
    });
    saveLocalAuthMap(map);
  }

  async function awardXp(amount) {
    var base = Math.max(1, Math.min(100, Math.floor(Number(amount) || 0)));
    if (!base) return;
    if (isHttpOrigin()) {
      if (!state.authToken || !state.currentUser || state.currentUser.isGuest || isLocalDemoAccount()) {
        return;
      }
      var srvAdd = base;
      if ((state.xpBoostCharges || 0) > 0) {
        srvAdd = Math.min(200, base * 2);
      }
      try {
        var res = await apiFetch('/api/levels/award-xp', {
          method: 'POST',
          body: JSON.stringify({ amount: srvAdd })
        });
        if (res && res.user) {
          applyServerUser(res.user);
          if (res.leveledUp) {
            playUiSound('reward');
            toast('Chúc mừng! Bạn đã đạt Cấp độ ' + res.newLevel + '! Mở Hồ sơ để nhận Kim cương & Xu.', 'success');
          }
          renderTopAndSidebar();
        }
      } catch (_err) {
        // Server handles rate limits cleanly
      }
      return;
    }
    var add = base;
    if ((state.xpBoostCharges || 0) > 0) {
      add = Math.min(200, base * 2);
      state.xpBoostCharges = Math.max(0, state.xpBoostCharges - 1);
      persistAll();
    }
    var prevLv = clampLevel(state.currentUser.level || 1);
    var nextXp = (state.currentUser.xp || 0) + add;
    var nextLv = Math.max(prevLv, getLevelFromXp(nextXp));
    state.currentUser.xp = nextXp;
    state.currentUser.level = nextLv;
    persistAll();
    if (nextLv > prevLv) {
      playUiSound('reward');
      toast('Chúc mừng! Bạn đã lên Cấp độ ' + nextLv + '!', 'success');
    }
    renderTopAndSidebar();
  }

  function applyServerUser(srvUser, opts) {
    if (!srvUser) return;
    var isDemo = srvUser.authSource === 'local_web' || !isHttpOrigin() || !state.authToken;
    var cur = state.currentUser || {};
    var sameUser = !cur.isGuest && (
      (cur.uid && srvUser.uid && cur.uid === srvUser.uid) ||
      (cur.email && srvUser.email && String(cur.email).toLowerCase() === String(srvUser.email).toLowerCase())
    );
    var keepPendingProfile = !(opts && opts.allowProfileOverwrite) && sameUser && hasPendingOrConflictEntity('profile');
    var resolvedBio = keepPendingProfile && typeof cur.bio === 'string'
      ? cur.bio
      : (typeof srvUser.bio === 'string' ? srvUser.bio : (sameUser && typeof cur.bio === 'string' ? cur.bio : ''));
    var resolvedName = keepPendingProfile && cur.displayName ? cur.displayName : (srvUser.displayName || cur.displayName || 'Thành viên');
    var resolvedAvatar = keepPendingProfile && typeof cur.avatarUrl === 'string' ? cur.avatarUrl : (srvUser.avatarUrl || '');
    var srvUpdatedAt = srvUser.updatedAt || srvUser.serverUpdatedAt || cur.serverUpdatedAt || '';
    state.currentUser = Object.assign({}, guestAccount, sameUser ? cur : {}, srvUser, {
      displayName: resolvedName,
      bio: resolvedBio,
      avatarUrl: resolvedAvatar,
      updatedAt: keepPendingProfile && cur.updatedAt ? cur.updatedAt : srvUpdatedAt,
      serverUpdatedAt: srvUpdatedAt,
      isGuest: false,
      staffRole: isDemo ? 'none' : (srvUser.staffRole || 'none')
    });
    if (srvUser.checkin && typeof srvUser.checkin === 'object') {
      state.checkin = Object.assign({ streak: 0, lastDate: '' }, srvUser.checkin);
    }
    if (Array.isArray(srvUser.claimedEvents)) {
      state.claimedEvents = srvUser.claimedEvents.slice();
    }
    if (Array.isArray(srvUser.unlockedChars)) {
      state.unlockedChars = srvUser.unlockedChars.slice();
    }
    if (Array.isArray(srvUser.inventory)) {
      state.inventory = srvUser.inventory.slice();
    }
    if (typeof srvUser.xpBoostCharges === 'number') {
      state.xpBoostCharges = Math.max(0, Math.floor(srvUser.xpBoostCharges));
    }
    if (srvUser.claimedMissions && typeof srvUser.claimedMissions === 'object') {
      var todayKey = getLocalDateKey();
      var weekKey = '';
      try {
        var nowVn = new Date(Date.now() + 7 * 3600000);
        var sy = new Date(Date.UTC(nowVn.getUTCFullYear(), 0, 1));
        var wk = Math.floor((nowVn.getTime() - sy.getTime()) / 86400000 / 7) + 1;
        weekKey = nowVn.getUTCFullYear() + '-W' + String(wk).padStart(2, '0');
      } catch (_e) {}
      (state.missions || []).forEach(function (ms) {
        var mk = srvUser.claimedMissions[ms.id];
        if (!mk) return;
        var activeMarker = ms.cycle === 'daily' ? ('day:' + todayKey) : (ms.cycle === 'weekly' ? ('week:' + weekKey) : 'once');
        if (mk === activeMarker || (ms.cycle === 'one_time' && mk === 'once')) {
          ms.status = 'claimed';
          ms.progress = ms.target;
        }
      });
    }
    var idx = state.users.findIndex(function (u) {
      return u.uid === state.currentUser.uid || u.email.toLowerCase() === state.currentUser.email.toLowerCase();
    });
    if (idx !== -1) state.users[idx] = Object.assign({}, state.users[idx], state.currentUser);
    else state.users.unshift(Object.assign({}, state.currentUser));
    if (isDemo) syncLocalAuthUserSnapshot(state.currentUser);
    persistAll();
  }

  function trackMission(missionId, inc) {
    var m = state.missions.find(function (item) { return item.id === missionId; });
    if (!m || m.status === 'claimed') return;
    m.progress = Math.min(m.target, (m.progress || 0) + (inc || 1));
    if (m.progress >= m.target) m.status = 'completed';
    persistAll();
  }

  function startOtpCooldown(btnEl, sec) {
    if (!btnEl) return;
    if (btnEl._otpCooldownTimer) {
      window.clearInterval(btnEl._otpCooldownTimer);
      btnEl._otpCooldownTimer = null;
    }
    var left = Math.max(10, Number(sec) || 45);
    var defaultLabel = btnEl.getAttribute('data-default-label') || btnEl.textContent;
    btnEl.setAttribute('data-default-label', defaultLabel);
    btnEl.disabled = true;
    btnEl.textContent = 'Chờ ' + left + 's';
    btnEl._otpCooldownTimer = window.setInterval(function () {
      left -= 1;
      if (left <= 0) {
        window.clearInterval(btnEl._otpCooldownTimer);
        btnEl._otpCooldownTimer = null;
        btnEl.disabled = false;
        btnEl.textContent = defaultLabel;
      } else {
        btnEl.textContent = 'Chờ ' + left + 's';
      }
    }, 1000);
  }

  // --- Navigation & Hash URL Routing ---
  var VALID_VIEWS = ['home', 'explore', 'create', 'character', 'messages', 'chat', 'missions', 'shop', 'levels', 'games', 'profile', 'author', 'admin', 'notifications'];
  var VIEW_TITLES = {
    home: 'Trang chủ',
    explore: 'Khám phá',
    create: 'Sáng tạo nhân vật',
    character: 'Chi tiết nhân vật',
    messages: 'Tin nhắn',
    chat: 'Phòng trò chuyện',
    missions: 'Nhiệm vụ & Đổi mã',
    shop: 'Cửa hàng Sublime',
    levels: 'Lộ trình Cấp độ 1–100',
    games: 'Trò chơi',
    profile: 'Hồ sơ cá nhân',
    author: 'Hồ sơ tác giả',
    admin: 'Quản trị hệ thống',
    notifications: 'Thông báo & Hoạt động'
  };

  function buildRouteHash(view, param) {
    var safeView = VALID_VIEWS.indexOf(view) !== -1 ? view : 'home';
    if ((safeView === 'character' || safeView === 'chat' || safeView === 'author') && param) {
      return '#/' + safeView + '/' + encodeURIComponent(param);
    }
    return '#/' + safeView;
  }

  function parseRouteHash() {
    var raw = typeof location !== 'undefined' ? (location.hash || '') : '';
    var cleaned = raw.replace(/^#\/?/, '').trim();
    if (!cleaned) return { view: 'home', param: null };
    var parts = cleaned.split('/');
    var view = parts[0] || 'home';
    if (VALID_VIEWS.indexOf(view) === -1) return { view: 'home', param: null };
    var param = parts[1] ? decodeURIComponent(parts.slice(1).join('/')) : null;
    return { view: view, param: param };
  }

  function getActiveRouteLabel() {
    if (state.view === 'profile' && state.profileTab === 'games' && state.gamesStandalone) {
      return VIEW_TITLES.games;
    }
    if (state.view === 'profile' && state.profileTab === 'shop') {
      if (state.profileShopSubTab === 'missions') return VIEW_TITLES.missions;
      if (state.profileShopSubTab === 'levels') return VIEW_TITLES.levels;
      return VIEW_TITLES.shop;
    }
    return VIEW_TITLES[state.view] || state.view;
  }

  function updateDocumentTitle() {
    if (typeof document === 'undefined') return;
    var label = getActiveRouteLabel();
    if (state.view === 'character' || state.view === 'chat') {
      var ch = getChar(state.activeCharId);
      if (ch) label = ch.name + (state.view === 'chat' ? ' · Trò chuyện' : '');
    } else if (state.view === 'author') {
      var au = state.users.find(function (u) { return u.uid === state.activeAuthorId; });
      if (au) label = au.displayName + ' · Tác giả';
    }
    document.title = state.view === 'home'
      ? 'Sublime — Nền tảng Nhân vật AI & Cộng đồng Sáng tạo'
      : label + ' — Sublime';
  }

  function navigate(view, param, opts) {
    var requestedView = VALID_VIEWS.indexOf(view) !== -1 ? view : 'home';
    var safeView = requestedView;
    var hashView = requestedView;
    if (requestedView === 'games') {
      state.profileTab = 'games';
      state.gamesStandalone = true;
      profileGames.mobilePlaying = false;
      safeView = 'profile';
    } else if (requestedView === 'shop' || requestedView === 'missions' || requestedView === 'levels') {
      state.gamesStandalone = false;
      state.profileTab = 'shop';
      state.profileShopSubTab = requestedView;
      if (requestedView === 'levels') {
        var curProg = getLevelProgress((state.currentUser && state.currentUser.xp) || 0, (state.currentUser && state.currentUser.level) || 1);
        state.pagination.levels = Math.max(1, Math.ceil(curProg.level / 20));
      }
      safeView = 'profile';
    } else if (requestedView === 'profile') {
      state.gamesStandalone = false;
      if ((state.profileTab === 'shop' || state.profileTab === 'games') && !(opts && opts.keepProfileTab)) {
        state.profileTab = 'chars';
      }
    } else {
      state.gamesStandalone = false;
    }

    var nextParam = param || null;
    if (safeView === 'character' && !nextParam) nextParam = state.activeCharId;
    if (safeView === 'chat' && !nextParam) nextParam = state.activeCharId;
    if (safeView === 'author' && !nextParam) nextParam = state.activeAuthorId;

    state.view = safeView;
    if (safeView === 'character' && nextParam) state.activeCharId = nextParam;
    if (safeView === 'chat' && nextParam) state.activeCharId = nextParam;
    if (safeView === 'author' && nextParam) state.activeAuthorId = nextParam;

    if (!(opts && opts.skipHash) && typeof location !== 'undefined') {
      var targetHash = buildRouteHash(hashView, nextParam);
      if (location.hash !== targetHash) {
        if (opts && opts.replaceHash && typeof history !== 'undefined' && history.replaceState) {
          history.replaceState(null, '', targetHash);
        } else {
          location.hash = targetHash;
        }
      }
    }

    if (state.view === 'create' && safeView !== 'create') {
      state.editingCharId = null;
    }
    if (safeView !== 'profile' || state.profileTab !== 'games') {
      if (typeof stopAllProfileGameTimers === 'function') stopAllProfileGameTimers();
    }
    if (safeView !== 'messages') {
      state.mobileThreadOpen = false;
    }
    if (typeof closeAllPopovers === 'function') closeAllPopovers();
    if (typeof closeChatToolsDrawer === 'function') closeChatToolsDrawer();
    document.querySelectorAll('.view-section').forEach(function (sec) {
      sec.classList.toggle('hidden', sec.id !== 'view-' + safeView);
    });
    renderAll();
    updateDocumentTitle();
    if (opts && opts.scrollToProfileTabs) {
      var profSection = document.getElementById('profile-content-section');
      if (profSection) {
        var topY = profSection.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top: Math.max(0, topY), behavior: 'smooth' });
      }
    } else if (!(opts && opts.preserveScroll)) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function renderTopAndSidebar() {
    var u = state.currentUser;
    var activeNav = state.view;
    if (activeNav === 'character' || activeNav === 'author') activeNav = 'explore';
    if (activeNav === 'chat') activeNav = 'messages';
    var isShopHub = (state.view === 'profile' && state.profileTab === 'shop');
    var isGamesHub = (state.view === 'profile' && state.profileTab === 'games' && state.gamesStandalone);

    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      var navVal = btn.getAttribute('data-nav');
      var isActive = false;
      if (navVal === 'shop') {
        isActive = isShopHub;
      } else if (navVal === 'games') {
        isActive = isGamesHub;
      } else if (navVal === 'profile') {
        isActive = activeNav === 'profile' && !isShopHub && !isGamesHub;
      } else {
        isActive = navVal === activeNav;
      }
      btn.classList.toggle('is-active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    var unreadNotifs = state.notifications.filter(function (n) { return !n.read; }).length;
    var unreadDms = state.dms.reduce(function (s, d) { return s + (d.unread || 0); }, 0);
    var unreadDmsLabel = unreadDms > 99 ? '99+' : String(unreadDms);

    var sideUnread = document.getElementById('sidebar-unread-count');
    if (sideUnread) {
      sideUnread.textContent = unreadDmsLabel;
      sideUnread.classList.toggle('hidden', unreadDms <= 0);
    }
    var bottomUnread = document.getElementById('bottom-unread-count');
    if (bottomUnread) {
      bottomUnread.textContent = unreadDmsLabel;
      bottomUnread.classList.toggle('hidden', unreadDms <= 0);
    }

    var adminBtn = document.getElementById('sidebar-admin-btn');
    if (adminBtn) adminBtn.classList.toggle('hidden', !isAdminCaller());
    var mobileAdminBtn = document.getElementById('mobile-menu-admin-btn');
    if (mobileAdminBtn) mobileAdminBtn.classList.toggle('hidden', !isAdminCaller());

    var sideName = document.getElementById('sidebar-user-name');
    var sideSub = document.getElementById('sidebar-user-sub');
    var sideAv = document.getElementById('sidebar-user-avatar');
    var sideAuthBtn = document.getElementById('sidebar-auth-btn');
    if (sideName) sideName.textContent = u.displayName || 'Khách Sublime';
    if (sideSub) {
      var roleLabel = u.isGuest ? 'Khách' : STAFF_LABEL[u.staffRole || 'none'] || 'Thành viên';
      sideSub.textContent = 'Cấp ' + (u.level || 1) + ' · ' + roleLabel;
    }
    if (sideAv) {
      var avUrl = getSafeImageUrl(u.avatarUrl);
      sideAv.innerHTML = avUrl
        ? '<img src="' + escapeHtml(avUrl) + '" alt="Avatar" referrerpolicy="no-referrer" />'
        : escapeHtml(firstLetter(u.displayName));
    }
    if (sideAuthBtn) {
      sideAuthBtn.textContent = u.isGuest ? 'Đăng nhập' : 'Tài khoản';
    }

    var lvEl = document.getElementById('topbar-level-text');
    var gmEl = document.getElementById('topbar-gems-text');
    var cnEl = document.getElementById('topbar-coins-text');
    var nfEl = document.getElementById('topbar-notif-count');
    var mWallet = document.getElementById('mobile-menu-wallet');
    var mSound = document.getElementById('mobile-sound-toggle-btn');
    if (lvEl) lvEl.textContent = 'Lv.' + (u.level || 1);
    if (gmEl) gmEl.textContent = formatNumber(u.gems || 0) + ' KC';
    if (cnEl) cnEl.textContent = formatNumber(u.coins || 0) + ' Xu';
    if (mWallet) mWallet.textContent = 'Lv.' + (u.level || 1) + ' · ' + formatNumber(u.gems || 0) + ' Kim cương · ' + formatNumber(u.coins || 0) + ' Xu';
    if (mSound) mSound.textContent = 'Âm thanh giao diện: ' + (state.soundMuted ? 'Tắt' : 'Bật');
    if (nfEl) {
      nfEl.textContent = unreadNotifs > 99 ? '99+' : String(unreadNotifs);
      nfEl.classList.toggle('hidden', unreadNotifs <= 0);
    }

    var isDarkNow = document.documentElement.classList.contains('dark');
    var themeMoon = document.getElementById('theme-icon-moon');
    var themeSun = document.getElementById('theme-icon-sun');
    var themeToggleEl = document.getElementById('theme-toggle-btn');
    if (themeMoon && themeSun) {
      themeMoon.classList.toggle('hidden', isDarkNow);
      themeSun.classList.toggle('hidden', !isDarkNow);
    }
    if (themeToggleEl) {
      themeToggleEl.setAttribute('aria-pressed', isDarkNow ? 'true' : 'false');
      themeToggleEl.setAttribute('title', isDarkNow ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
    }

    var soundOn = document.getElementById('sound-icon-on');
    var soundOff = document.getElementById('sound-icon-off');
    if (soundOn && soundOff) {
      soundOn.classList.toggle('hidden', state.soundMuted);
      soundOff.classList.toggle('hidden', !state.soundMuted);
    }

    var topAuth = document.getElementById('topbar-auth-trigger');
    var topAvatarBtn = document.getElementById('topbar-user-avatar-btn');
    var topAdminBtn = document.getElementById('topbar-admin-btn');
    if (topAuth) topAuth.classList.toggle('hidden', !u.isGuest);
    if (topAvatarBtn) {
      topAvatarBtn.classList.toggle('hidden', Boolean(u.isGuest));
      if (!u.isGuest) {
        var topAvUrl = getSafeImageUrl(u.avatarUrl);
        topAvatarBtn.innerHTML = topAvUrl
          ? '<img src="' + escapeHtml(topAvUrl) + '" alt="Hồ sơ cá nhân" referrerpolicy="no-referrer" data-fallback="' + escapeHtml(firstLetter(u.displayName)) + '" />'
          : escapeHtml(firstLetter(u.displayName));
      }
    }
    if (topAdminBtn) {
      var showAdmin = isAdminCaller();
      topAdminBtn.classList.toggle('hidden', !showAdmin);
      var onAdminView = state.view === 'admin';
      topAdminBtn.classList.toggle('is-active', onAdminView);
      if (onAdminView) topAdminBtn.setAttribute('aria-current', 'page');
      else topAdminBtn.removeAttribute('aria-current');
    }
    updateConnectivityUi();
    updateInstallButtonsUi();
  }

  var _menuSeq = 0;

  function closeAllPopovers() {
    document.querySelectorAll('.popover-panel').forEach(function (panel) {
      panel.classList.add('hidden');
    });
    document.querySelectorAll('.menu-anchor.is-open').forEach(function (anchor) {
      anchor.classList.remove('is-open');
    });
    document.querySelectorAll('.has-open-menu').forEach(function (card) {
      card.classList.remove('has-open-menu');
    });
    document.querySelectorAll('[data-menu-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  function openChatToolsDrawer() {
    var d = document.getElementById('chat-tools-drawer');
    if (d) d.classList.remove('hidden');
  }

  function closeChatToolsDrawer() {
    var d = document.getElementById('chat-tools-drawer');
    if (d) d.classList.add('hidden');
  }

  function canManageChar(c) {
    if (!c) return false;
    return c.authorId === state.currentUser.uid ||
      isAdminCaller() ||
      Boolean(state.currentUser.isGuest && c.authorId === 'guest-local');
  }

  function deleteCharacterById(charId) {
    var wasActive = state.activeCharId === charId;
    state.characters = state.characters.filter(function (c) { return c.id !== charId; });
    state.saves = state.saves.filter(function (id) { return id !== charId; });
    state.likes = state.likes.filter(function (id) { return id !== charId; });
    state.unlockedChars = state.unlockedChars.filter(function (id) { return id !== charId; });
    delete state.chats[charId];
    delete state.chatMemories[charId];
    delete state.affection[charId];
    delete state.diaries[charId];
    if (state.editingCharId === charId) state.editingCharId = null;
    if (wasActive) {
      state.activeCharId = state.characters[0] ? state.characters[0].id : null;
    }
    persistAll();
    toast('Đã xóa nhân vật.', 'success');
    if (wasActive && (state.view === 'character' || state.view === 'chat')) {
      navigate('explore');
    } else {
      renderAll();
    }
  }

  function renderCharacterCardHtml(c, mode) {
    var artwork = getSafeImageUrl(c.avatarUrl) || getSafeImageUrl(c.coverUrl);
    var liked = state.likes.indexOf(c.id) !== -1;
    var flags = [];
    if (c.type === 'html') flags.push('HTML');
    if (c.isVipOnly) flags.push('VIP');
    if (c.tokenPrice > 0) flags.push(c.tokenPrice + ' KC');
    if (c.isNsfw18) flags.push('18+');

    var menuId = 'card-menu-' + (++_menuSeq);
    var deleteMenuHtml = '';
    if (mode === 'saved') {
      deleteMenuHtml = '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-saved="' + escapeHtml(c.id) + '">Bỏ lưu</button>';
    } else if (canManageChar(c)) {
      deleteMenuHtml = '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-char="' + escapeHtml(c.id) + '">Xóa nhân vật</button>';
    }

    var charSyncBadge = renderEntitySyncBadgeHtml('character', c.id);
    var metaLine = (c.authorName || 'Sublime') + ' · ' + formatNumber(c.chatCount || 0) + ' chat · ' + (liked ? '♥ ' : '♡ ') + formatNumber(c.likeCount || 0);
    return (
      '<article class="char-card">' +
      '<div class="char-card-media-wrap" data-open-char="' + escapeHtml(c.id) + '">' +
      (artwork
        ? '<img src="' + escapeHtml(artwork) + '" alt="' + escapeHtml(c.name) + '" loading="lazy" referrerpolicy="no-referrer" />'
        : '<div class="char-card-placeholder" aria-hidden="true">' + escapeHtml(firstLetter(c.name)) + '</div>') +
      '<div class="char-card-scrim"></div>' +
      (flags.length ? '<span class="char-card-flag">' + escapeHtml(flags.join(' · ')) + '</span>' : '') +
      '<div class="char-card-overlay">' +
      '<h3 class="char-card-title truncate">' + escapeHtml(c.name) + (charSyncBadge ? ' ' + charSyncBadge : '') + '</h3>' +
      '<p class="char-card-desc">' + escapeHtml(c.shortDescription || (c.greetings && c.greetings[0]) || '') + '</p>' +
      '<div class="char-card-overlay-meta tabular">' + escapeHtml(metaLine) + '</div>' +
      '</div></div>' +
      '<div class="menu-anchor char-card-menu-anchor">' +
      '<button type="button" class="char-card-more-btn" data-menu-toggle="' + menuId + '" aria-label="Tùy chọn ' + escapeHtml(c.name) + '" aria-expanded="false" aria-controls="' + menuId + '">⋯</button>' +
      '<div id="' + menuId + '" class="popover-panel hidden" role="menu">' +
      '<button type="button" class="popover-item" role="menuitem" data-open-chat="' + escapeHtml(c.id) + '">Trò chuyện ngay</button>' +
      '<button type="button" class="popover-item" role="menuitem" data-open-char="' + escapeHtml(c.id) + '">Xem chi tiết</button>' +
      '<button type="button" class="popover-item" role="menuitem" data-like-char="' + escapeHtml(c.id) + '">' + (liked ? 'Bỏ thích' : 'Thích') + ' (' + formatNumber(c.likeCount || 0) + ')</button>' +
      deleteMenuHtml +
      '</div></div></article>'
    );
  }

  function getVisibleCharacters() {
    return state.characters.filter(function (c) {
      if (c.status === 'pending' || c.status === 'draft') {
        return c.authorId === state.currentUser.uid || isAdminCaller();
      }
      if (!state.showNsfw && c.isNsfw18) return false;
      return true;
    });
  }

  // --- View Renderers ---
  async function claimDailyCheckin() {
    if (isOffline()) {
      toast('Đang ngoại tuyến. Điểm danh nhận Xu / Kim cương cần kết nối mạng.', 'error');
      return;
    }
    if (isHttpOrigin()) {
      if (!requireServerWalletSession('điểm danh nhận thưởng')) return;
      try {
        var res = await apiFetch('/api/wallet/checkin', { method: 'POST', body: '{}' });
        if (res && res.user) {
          applyServerUser(res.user);
          var rwSrv = res.reward || {};
          if (rwSrv.coins) addTransaction('coins', 'reward', rwSrv.coins, 'Điểm danh Ngày ' + res.day);
          if (rwSrv.gems) addTransaction('gems', 'reward', rwSrv.gems, 'Điểm danh Ngày ' + res.day);
          playUiSound('reward');
          toast('Điểm danh Ngày ' + res.day + ' thành công! Nhận ' + (rwSrv.label || '') + ' và +' + (rwSrv.xp || 20) + ' XP.', 'success');
          renderAll();
        }
      } catch (err) {
        toast((err && err.message) || 'Không thể điểm danh lúc này.', 'error');
      }
      return;
    }

    var today = getLocalDateKey();
    var ck = state.checkin || { streak: 0, lastDate: '' };
    if (ck.lastDate === today) {
      toast('Hôm nay bạn đã điểm danh rồi! Quay lại vào ngày mai nhé.', 'error');
      return;
    }
    var nextDay = ((Number(ck.streak) || 0) % 7) + 1;
    var rw = CHECKIN_REWARDS[nextDay - 1] || CHECKIN_REWARDS[0];
    ck.streak = nextDay;
    ck.lastDate = today;
    state.checkin = ck;
    if (rw.coins) {
      state.currentUser.coins = (state.currentUser.coins || 0) + rw.coins;
      addTransaction('coins', 'reward', rw.coins, 'Điểm danh Ngày ' + nextDay);
    }
    if (rw.gems) {
      state.currentUser.gems = (state.currentUser.gems || 0) + rw.gems;
      addTransaction('gems', 'reward', rw.gems, 'Điểm danh Ngày ' + nextDay);
    }
    awardXp(rw.xp || 20);
    playUiSound('reward');
    persistAll();
    toast('Điểm danh Ngày ' + nextDay + ' thành công! Nhận ' + rw.label + ' và +' + rw.xp + ' XP.', 'success');
    renderAll();
  }

  function renderHome() {
    var visible = getVisibleCharacters().filter(function (c) { return c.status === 'published' || !c.status; });
    var creators = state.users.filter(function (u) {
      return u.tier === 'creator' || u.tier === 'vip_creator' || u.staffRole === 'owner' || u.staffRole === 'admin';
    });

    var mChars = document.getElementById('home-metric-chars');
    var mCreators = document.getElementById('home-metric-creators');
    var mMods = document.getElementById('home-metric-modules');
    if (mChars) mChars.textContent = formatNumber(visible.length);
    if (mCreators) mCreators.textContent = formatNumber(creators.length);
    if (mMods) mMods.textContent = formatNumber(state.chatModules.filter(function (m) { return m.enabled !== false; }).length) + ' mô-đun';

    // 1. Tiếp tục trò chuyện (Recent AI Chats)
    var recentSec = document.getElementById('home-recent-section');
    var recentBox = document.getElementById('home-recent-chats');
    if (recentSec && recentBox) {
      var recentItems = Object.keys(state.chats || {}).map(function (cid) {
        var ch = getChar(cid);
        var msgs = getChatMessages(cid);
        if (!ch || !msgs.length) return null;
        return { char: ch, lastMsg: msgs[msgs.length - 1], count: msgs.length };
      }).filter(Boolean).slice(0, 6);
      recentSec.classList.toggle('hidden', recentItems.length === 0);
      recentBox.innerHTML = recentItems.map(function (it) {
        var c = it.char;
        var snippet = (it.lastMsg && it.lastMsg.content) ? String(it.lastMsg.content).replace(/\s+/g, ' ').trim() : 'Nhấn để tiếp tục';
        return (
          '<div class="recent-chat-card">' +
          '<div class="avatar-sm pointer" data-open-chat="' + escapeHtml(c.id) + '">' + renderAvatarHtml(c.avatarUrl, c.name, c.name) + '</div>' +
          '<div class="flex-fill min-w-0 pointer" data-open-chat="' + escapeHtml(c.id) + '">' +
          '<strong class="truncate block">' + escapeHtml(c.name) + '</strong>' +
          '<div class="meta-line truncate">' + escapeHtml(snippet) + '</div>' +
          '</div>' +
          '<div class="menu-anchor shrink-0">' +
          '<button type="button" class="icon-btn icon-btn--plain" data-menu-toggle="rec-menu-' + escapeHtml(c.id) + '" aria-label="Tùy chọn chat ' + escapeHtml(c.name) + '" aria-expanded="false">⋯</button>' +
          '<div id="rec-menu-' + escapeHtml(c.id) + '" class="popover-panel hidden" role="menu">' +
          '<button type="button" class="popover-item" role="menuitem" data-open-chat="' + escapeHtml(c.id) + '">Tiếp tục chat</button>' +
          '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-bot-chat="' + escapeHtml(c.id) + '">Xóa lịch sử chat</button>' +
          '</div></div></div>'
        );
      }).join('');
    }

    // 2. Sự kiện cộng đồng (Top of Home)
    var hiddenSet = new Set(state.hiddenEvents || []);
    var visibleEvents = (state.events || []).filter(function (ev) { return !hiddenSet.has(ev.id); });
    var restoreEvBtn = document.getElementById('home-restore-events-btn');
    var manageEvBtn = document.getElementById('home-manage-events-btn');
    if (restoreEvBtn) restoreEvBtn.classList.toggle('hidden', (state.hiddenEvents || []).length === 0);
    if (manageEvBtn) manageEvBtn.classList.toggle('hidden', !isAdminCaller());

    var evGrid = document.getElementById('home-events-grid');
    if (evGrid) {
      evGrid.innerHTML = visibleEvents.length
        ? visibleEvents.map(function (ev) {
            var prog = getEventProgress(ev);
            var isClaimed = (state.claimedEvents || []).indexOf(ev.id) !== -1;
            var countdown = getDaysRemainingText(ev.endsAt);
            var evMenuId = 'ev-menu-' + (++_menuSeq);
            return (
              '<article class="card card-flex stack-sm event-card">' +
              '<div class="event-banner"><img src="' + escapeHtml(ev.bannerUrl || ASSETS.heroEvent) + '" alt="' + escapeHtml(ev.title) + '" referrerpolicy="no-referrer" /></div>' +
              '<div class="row-between"><span class="meta-line tabular">' + escapeHtml(countdown) + '</span>' +
              '<div class="menu-anchor shrink-0">' +
              '<button type="button" class="icon-btn icon-btn--plain" data-menu-toggle="' + evMenuId + '" aria-label="Tùy chọn sự kiện" aria-expanded="false">⋯</button>' +
              '<div id="' + evMenuId + '" class="popover-panel hidden" role="menu">' +
              '<button type="button" class="popover-item" role="menuitem" data-open-event="' + escapeHtml(ev.id) + '">Xem chi tiết</button>' +
              '<button type="button" class="popover-item" role="menuitem" data-hide-event="' + escapeHtml(ev.id) + '">Ẩn khỏi trang chủ</button>' +
              (isAdminCaller() ? '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-event="' + escapeHtml(ev.id) + '">Xóa sự kiện</button>' : '') +
              '</div></div></div>' +
              '<strong class="event-title">' + escapeHtml(ev.title) + '</strong>' +
              '<p class="page-sub no-margin">' + escapeHtml(ev.subtitle) + '</p>' +
              '<div class="event-progress-wrap">' +
              '<div class="row-between"><span class="meta-line">' + escapeHtml(ev.rewardText) + '</span><span class="meta-line tabular">' + prog.current + '/' + prog.target + '</span></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + prog.pct + '%;"></div></div>' +
              '</div>' +
              '<div class="row-between mt-auto">' +
              '<button type="button" class="btn btn-sm" data-open-event="' + escapeHtml(ev.id) + '">Chi tiết</button>' +
              (isClaimed
                ? '<button type="button" class="btn btn-sm" disabled>✓ Đã nhận thưởng</button>'
                : prog.ready
                  ? '<button type="button" class="btn btn-primary btn-sm" data-claim-event="' + escapeHtml(ev.id) + '">Nhận thưởng</button>'
                  : '<button type="button" class="btn btn-primary btn-sm" data-join-event="' + escapeHtml(ev.id) + '">Tham gia</button>') +
              '</div></article>'
            );
          }).join('')
        : '<div class="empty-state">Bạn đã ẩn hết sự kiện.<div class="empty-state-actions"><button type="button" class="btn btn-sm" id="home-restore-events-inline">Hiện lại sự kiện</button></div></div>';
    }

    var annBar = document.getElementById('home-announcement-bar');
    if (annBar) annBar.classList.toggle('hidden', state.annDismissed);

    var nsfwBtn = document.getElementById('home-nsfw-toggle');
    if (nsfwBtn) nsfwBtn.textContent = '18+: ' + (state.showNsfw ? 'Hiện' : 'Ẩn');

    var sub = document.getElementById('home-chars-sub');
    if (sub) sub.textContent = visible.length + ' nhân vật sẵn sàng trò chuyện';

    var grid = document.getElementById('home-featured-grid');
    if (grid) {
      grid.innerHTML = visible.length
        ? visible.slice(0, 8).map(renderCharacterCardHtml).join('')
        : '<div class="empty-state">Chưa có nhân vật phù hợp bộ lọc hiện tại.</div>';
    }

    var creatorsGrid = document.getElementById('home-creators-grid');
    if (creatorsGrid) {
      creatorsGrid.innerHTML = creators.slice(0, 4).map(function (u) {
        return (
          '<div class="creator-row-item">' +
          '<div class="avatar-sm">' + renderAvatarHtml(u.avatarUrl, u.displayName, 'Avatar ' + u.displayName) + '</div>' +
          '<div class="flex-fill min-w-0">' +
          '<strong class="truncate block">' + escapeHtml(u.displayName) + '</strong>' +
          '<div class="meta-line truncate-meta">' + escapeHtml((TIER_LABEL[u.tier] || 'Creator') + ' · Lv.' + (u.level || 1)) + '</div>' +
          '<div class="page-sub no-margin truncate">' + escapeHtml(u.bio || 'Tác giả trên Sublime') + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-sm" data-open-author="' + escapeHtml(u.uid) + '">Xem</button>' +
          '</div>'
        );
      }).join('');
    }
  }

  function renderExplore() {
    document.querySelectorAll('[data-explore-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-explore-tab') === state.exploreTab);
    });

    document.getElementById('explore-chars-panel').classList.toggle('hidden', state.exploreTab !== 'characters');
    var lbPanel = document.getElementById('explore-leaderboard-panel');
    if (lbPanel) lbPanel.classList.toggle('hidden', state.exploreTab !== 'leaderboard');
    document.getElementById('explore-forum-panel').classList.toggle('hidden', state.exploreTab !== 'forum');
    document.getElementById('explore-articles-panel').classList.toggle('hidden', state.exploreTab !== 'articles');
    document.getElementById('explore-couples-panel').classList.toggle('hidden', state.exploreTab !== 'couples');
    document.getElementById('explore-creators-panel').classList.toggle('hidden', state.exploreTab !== 'creators');

    if (state.exploreTab === 'characters') {
      var genreTabs = document.getElementById('explore-genre-tabs');
      if (genreTabs) {
        genreTabs.innerHTML = GENRES.map(function (g) {
          return '<button type="button" class="chip-btn' + (state.exploreGenre === g ? ' is-active' : '') + '" data-genre="' + escapeHtml(g) + '">' + escapeHtml(g) + '</button>';
        }).join('');
      }
      ['all', 'standard', 'html'].forEach(function (t) {
        var btn = document.getElementById('filter-type-' + t);
        if (btn) btn.classList.toggle('btn-primary', state.exploreType === t);
      });
      var nsfwBtn = document.getElementById('explore-nsfw-btn');
      if (nsfwBtn) nsfwBtn.textContent = '18+: ' + (state.showNsfw ? 'Đang hiện' : 'Đang ẩn');

      var q = state.searchQuery.trim().toLowerCase();
      var searchStatus = document.getElementById('explore-search-status');
      var searchLabel = document.getElementById('explore-search-label');
      if (searchStatus) searchStatus.classList.toggle('hidden', !q);
      if (searchLabel && q) searchLabel.textContent = 'Kết quả tìm kiếm cho "' + state.searchQuery.trim() + '"';

      var list = getVisibleCharacters().filter(function (c) {
        if (state.exploreGenre !== 'Tất cả' && c.category !== state.exploreGenre) return false;
        if (state.exploreType !== 'all' && c.type !== state.exploreType) return false;
        if (q) {
          var hay = [c.name, c.authorName, c.category, c.shortDescription, (c.tags || []).join(' ')].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (state.exploreSort === 'likes') {
        list.sort(function (a, b) { return (b.likeCount || 0) - (a.likeCount || 0); });
      } else if (state.exploreSort === 'newest') {
        list.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
      } else {
        list.sort(function (a, b) { return (b.chatCount || 0) - (a.chatCount || 0); });
      }

      var charsGrid = document.getElementById('explore-chars-grid');
      var charsPagEl = document.getElementById('explore-chars-pagination');
      var charPage = paginateSlice(list, 'exploreChars', 6);
      if (charsGrid) {
        charsGrid.innerHTML = charPage.items.length
          ? charPage.items.map(renderCharacterCardHtml).join('')
          : '<div class="empty-state">Không tìm thấy nhân vật nào khớp điều kiện lọc.' +
            '<div class="empty-state-actions"><button type="button" class="btn btn-sm" id="explore-reset-filters-btn">Đặt lại bộ lọc</button></div></div>';
      }
      if (charsPagEl) {
        var charsPagHtml = renderPaginationHtml('exploreChars', charPage);
        charsPagEl.innerHTML = charsPagHtml;
        charsPagEl.classList.toggle('hidden', !charsPagHtml);
      }
    } else if (state.exploreTab === 'leaderboard' && lbPanel) {
      var lbSub = state.leaderboardTab || 'characters';
      var subHtml =
        '<div class="chip-scroll">' +
        '<button type="button" class="chip-btn' + (lbSub === 'characters' ? ' is-active' : '') + '" data-leaderboard-sub="characters">Top Nhân vật</button>' +
        '<button type="button" class="chip-btn' + (lbSub === 'creators' ? ' is-active' : '') + '" data-leaderboard-sub="creators">Top Tác giả</button>' +
        '<button type="button" class="chip-btn' + (lbSub === 'levels' ? ' is-active' : '') + '" data-leaderboard-sub="levels">Top Cấp độ 1–100</button>' +
        '</div>';
      var rowsHtml = '';
      if (lbSub === 'characters') {
        var topChars = getVisibleCharacters().slice().sort(function (a, b) {
          var scoreA = (a.chatCount || 0) + (a.likeCount || 0) * 2 + (a.nominationCount || 0) * 5;
          var scoreB = (b.chatCount || 0) + (b.likeCount || 0) * 2 + (b.nominationCount || 0) * 5;
          return scoreB - scoreA;
        }).slice(0, 15);
        rowsHtml = topChars.map(function (c, i) {
          var rCls = i === 0 ? ' is-top-1' : i < 3 ? ' is-top-' + (i + 1) : '';
          return (
            '<div class="leaderboard-row pointer" data-open-char="' + escapeHtml(c.id) + '">' +
            '<span class="leaderboard-rank' + rCls + ' tabular">' + (i + 1) + '</span>' +
            '<div class="avatar-sm">' + renderAvatarHtml(c.avatarUrl, c.name, c.name) + '</div>' +
            '<div class="flex-fill min-w-0"><strong class="truncate block">' + escapeHtml(c.name) + '</strong>' +
            '<div class="meta-line truncate">' + escapeHtml(c.category || 'Đời thường') + ' · Tác giả ' + escapeHtml(c.authorName || 'Sublime') + '</div></div>' +
            '<div class="row shrink-0"><span class="meta-line tabular">' + formatNumber(c.chatCount || 0) + ' chat · ♥ ' + formatNumber(c.likeCount || 0) + '</span>' +
            '<button type="button" class="btn btn-sm" data-open-chat="' + escapeHtml(c.id) + '">Chat</button></div>' +
            '</div>'
          );
        }).join('');
      } else if (lbSub === 'creators') {
        var creatorScores = state.users.map(function (u) {
          var owned = state.characters.filter(function (c) { return c.authorId === u.uid; });
          var chatsSum = owned.reduce(function (s, c) { return s + (c.chatCount || 0); }, 0);
          var likesSum = owned.reduce(function (s, c) { return s + (c.likeCount || 0); }, 0);
          return { user: u, count: owned.length, chats: chatsSum, likes: likesSum, score: chatsSum + likesSum * 2 + (u.followersCount || 0) * 3 };
        }).sort(function (a, b) { return b.score - a.score; }).slice(0, 15);
        rowsHtml = creatorScores.map(function (entry, i) {
          var u = entry.user;
          var rCls = i === 0 ? ' is-top-1' : i < 3 ? ' is-top-' + (i + 1) : '';
          return (
            '<div class="leaderboard-row pointer" data-open-author="' + escapeHtml(u.uid) + '">' +
            '<span class="leaderboard-rank' + rCls + ' tabular">' + (i + 1) + '</span>' +
            '<div class="avatar-sm">' + renderAvatarHtml(u.avatarUrl, u.displayName, u.displayName) + '</div>' +
            '<div class="flex-fill min-w-0"><strong class="truncate block">' + escapeHtml(u.displayName) + '</strong>' +
            '<div class="meta-line truncate">' + entry.count + ' nhân vật · ' + formatNumber(u.followersCount || 0) + ' theo dõi</div></div>' +
            '<span class="meta-line tabular shrink-0">' + formatNumber(entry.chats) + ' lượt chat</span>' +
            '</div>'
          );
        }).join('');
      } else {
        var topUsers = state.users.slice().sort(function (a, b) {
          if ((b.level || 1) !== (a.level || 1)) return (b.level || 1) - (a.level || 1);
          return (b.xp || 0) - (a.xp || 0);
        }).slice(0, 15);
        rowsHtml = topUsers.map(function (u, i) {
          var rCls = i === 0 ? ' is-top-1' : i < 3 ? ' is-top-' + (i + 1) : '';
          return (
            '<div class="leaderboard-row pointer" data-open-author="' + escapeHtml(u.uid) + '">' +
            '<span class="leaderboard-rank' + rCls + ' tabular">' + (i + 1) + '</span>' +
            '<div class="avatar-sm">' + renderAvatarHtml(u.avatarUrl, u.displayName, u.displayName) + '</div>' +
            '<div class="flex-fill min-w-0"><strong class="truncate block">' + escapeHtml(u.displayName) + '</strong>' +
            '<div class="meta-line truncate">' + escapeHtml(getLevelTierName(u.level || 1)) + ' · ' + escapeHtml(TIER_LABEL[u.tier || 'user'] || 'User') + '</div></div>' +
            '<span class="meta-line tabular fw-700 shrink-0">Cấp ' + (u.level || 1) + '</span>' +
            '</div>'
          );
        }).join('');
      }
      lbPanel.innerHTML = subHtml + '<div class="leaderboard-list">' + (rowsHtml || '<div class="empty-state">Chưa có dữ liệu xếp hạng.</div>') + '</div>';
    } else if (state.exploreTab === 'forum') {
      var forumList = document.getElementById('explore-forum-list');
      var forumPagEl = document.getElementById('explore-forum-pagination');
      var forumPage = paginateSlice(state.forumPosts, 'exploreForum', 5);
      if (forumList) {
        forumList.innerHTML = forumPage.items.length
          ? forumPage.items.map(function (p) {
              var canDelPost = isAdminCaller() || p.authorId === state.currentUser.uid || p.authorName === state.currentUser.displayName;
              return (
                '<article class="card stack-sm">' +
                '<div class="row-between"><div class="min-w-0"><strong>' + escapeHtml(p.title) + '</strong>' +
                '<div class="meta-line">' + escapeHtml(p.category) + ' · ' + escapeHtml(p.authorName) + ' · ' + escapeHtml(p.createdAt) + '</div></div>' +
                (canDelPost
                  ? '<div class="menu-anchor"><button type="button" class="icon-btn icon-btn--plain" data-menu-toggle="forum-menu-' + escapeHtml(p.id) + '" aria-label="Tùy chọn bài viết" aria-expanded="false">⋯</button>' +
                    '<div id="forum-menu-' + escapeHtml(p.id) + '" class="popover-panel hidden" role="menu">' +
                    '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-forum="' + escapeHtml(p.id) + '">Xóa bài viết</button></div></div>'
                  : '') +
                '</div>' +
                '<p class="no-margin prose-body">' + escapeHtml(p.content) + '</p>' +
                '<div class="row"><button type="button" class="btn btn-ghost btn-sm tabular" data-like-forum="' + escapeHtml(p.id) + '">♥ ' + formatNumber(p.likesCount || 0) + '</button></div>' +
                '</article>'
              );
            }).join('')
          : '<div class="empty-state">Chưa có bài viết thảo luận nào.</div>';
      }
      if (forumPagEl) {
        var forumPagHtml = renderPaginationHtml('exploreForum', forumPage);
        forumPagEl.innerHTML = forumPagHtml;
        forumPagEl.classList.toggle('hidden', !forumPagHtml);
      }
    } else if (state.exploreTab === 'articles') {
      var artPanel = document.getElementById('explore-articles-panel');
      artPanel.innerHTML = SEED_ARTICLES.map(function (a) {
        return (
          '<article class="card stack-sm">' +
          '<div class="meta-line">' + escapeHtml(a.kind) + ' · ' + escapeHtml(a.authorName) + '</div>' +
          '<h3 class="no-margin section-title-sm">' + escapeHtml(a.title) + '</h3>' +
          '<p class="page-sub no-margin">' + escapeHtml(a.summary) + '</p>' +
          '<div class="row mt-auto"><button type="button" class="btn btn-sm" data-read-article="' + escapeHtml(a.id) + '">Đọc toàn văn</button></div>' +
          '</article>'
        );
      }).join('');
    } else if (state.exploreTab === 'couples') {
      var cpPanel = document.getElementById('explore-couples-panel');
      cpPanel.innerHTML = state.couples.length
        ? state.couples.map(function (cp) {
            var voted = state.votedCouples.indexOf(cp.id) !== -1;
            return (
              '<article class="card stack-sm">' +
              '<div class="row-between"><strong>' + escapeHtml(cp.aName) + ' × ' + escapeHtml(cp.bName) + '</strong>' +
              '<div class="row"><span class="tabular meta-line">' + cp.days + ' ngày</span>' +
              (isAdminCaller()
                ? '<div class="menu-anchor"><button type="button" class="icon-btn icon-btn--plain" data-menu-toggle="cp-menu-' + escapeHtml(cp.id) + '" aria-label="Tùy chọn cặp đôi" aria-expanded="false">⋯</button>' +
                  '<div id="cp-menu-' + escapeHtml(cp.id) + '" class="popover-panel hidden" role="menu">' +
                  '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-couple="' + escapeHtml(cp.id) + '">Xóa cặp đôi</button></div></div>'
                : '') +
              '</div></div>' +
              '<p class="page-sub no-margin">' + escapeHtml(cp.note) + '</p>' +
              '<div class="row-between">' +
              '<span class="meta-line tabular">Bình chọn: ' + formatNumber(cp.votes) + '</span>' +
              '<button type="button" class="btn btn-sm' + (voted ? ' btn-primary' : '') + '" data-vote-couple="' + escapeHtml(cp.id) + '">' + (voted ? '✓ Đã bình chọn' : 'Bình chọn') + '</button>' +
              '</div></article>'
            );
          }).join('')
        : '<div class="empty-state">Chưa có cặp đôi nào.</div>';
    } else if (state.exploreTab === 'creators') {
      var crPanel = document.getElementById('explore-creators-panel');
      crPanel.innerHTML = state.users.map(function (u) {
        return (
          '<div class="card stack-sm">' +
          '<div class="row">' +
          '<div class="avatar-sm">' + renderAvatarHtml(u.avatarUrl, u.displayName, 'Avatar ' + u.displayName) + '</div>' +
          '<div><strong>' + escapeHtml(u.displayName) + '</strong><div class="meta-line">' + escapeHtml(TIER_LABEL[u.tier] || 'User') + ' · Lv.' + (u.level || 1) + '</div></div>' +
          '</div>' +
          '<p class="page-sub no-margin">' + escapeHtml(u.bio || '') + '</p>' +
          '<button type="button" class="btn btn-sm" data-open-author="' + escapeHtml(u.uid) + '">Hồ sơ tác giả</button>' +
          '</div>'
        );
      }).join('');
    }
  }

  function renderCreate() {
    document.querySelectorAll('[data-create-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-create-tab') === state.createTab);
    });
    document.getElementById('create-standard-panel').classList.toggle('hidden', state.createTab !== 'standard');
    document.getElementById('create-html-panel').classList.toggle('hidden', state.createTab !== 'html');
    document.getElementById('create-mine-panel').classList.toggle('hidden', state.createTab !== 'mine');

    if (state.createTab === 'html') {
      var editor = document.getElementById('html-code-editor');
      if (editor && !editor.value.trim()) {
        editor.value = getHtmlTemplate('status-card');
      }
      updateHtmlSandboxPreview();
    } else if (state.createTab === 'mine') {
      var mine = state.characters.filter(function (c) {
        return c.authorId === state.currentUser.uid || (state.currentUser.isGuest && c.authorId === 'guest-local');
      });
      var mineGrid = document.getElementById('create-mine-grid');
      mineGrid.innerHTML = mine.length
        ? mine.map(renderCharacterCardHtml).join('')
        : '<div class="empty-state">Bạn chưa tạo nhân vật nào. Hãy thử tạo một nhân vật ngay!</div>';
    }
  }

  function updateHtmlSandboxPreview() {
    var editor = document.getElementById('html-code-editor');
    var frame = document.getElementById('html-sandbox-preview');
    var warnBox = document.getElementById('html-validation-box');
    var avInput = document.getElementById('html-char-avatar-url');
    if (!editor || !frame) return;
    var code = editor.value;
    var warnings = validateHtmlCharacterCode(code);
    if (warnBox) {
      if (warnings.length) {
        warnBox.textContent = warnings.join(' ');
        warnBox.classList.remove('hidden');
      } else {
        warnBox.classList.add('hidden');
      }
    }
    var previewAvatar = getSafeImageUrl(avInput ? avInput.value : '') || ASSETS.elena;
    frame.srcdoc = buildSandboxedSrcDoc(code, previewAvatar);
  }

  function renderCharacterDetail() {
    var c = getChar(state.activeCharId);
    if (!c) {
      document.getElementById('detail-name').textContent = 'Không tìm thấy nhân vật';
      document.getElementById('detail-meta').textContent = 'Liên kết có thể đã bị xóa hoặc không hợp lệ.';
      document.getElementById('detail-description').textContent = 'Hãy quay lại trang Khám phá để chọn nhân vật khác.';
      document.getElementById('detail-personality').textContent = '—';
      document.getElementById('detail-lore').textContent = '—';
      document.getElementById('detail-avatar-box').innerHTML = '?';
      document.getElementById('detail-cover-img').classList.add('hidden');
      document.getElementById('detail-html-wrap').classList.add('hidden');
      var dtTabs = document.getElementById('detail-tabs');
      if (dtTabs) dtTabs.classList.add('hidden');
      ['detail-chat-btn', 'detail-like-btn', 'detail-save-btn'].forEach(function (bid) {
        var b = document.getElementById(bid);
        if (b) b.classList.add('hidden');
      });
      document.getElementById('detail-owner-actions').innerHTML = '<button type="button" class="popover-item" role="menuitem" data-nav="explore">Về Khám phá</button>';
      document.getElementById('detail-comment-count').textContent = '0 bình luận';
      document.getElementById('detail-comments-list').innerHTML = '<div class="empty-state">Nhân vật này không tồn tại.</div>';
      return;
    }
    var dtTabsVis = document.getElementById('detail-tabs');
    if (dtTabsVis) dtTabsVis.classList.remove('hidden');
    ['detail-chat-btn', 'detail-like-btn', 'detail-save-btn'].forEach(function (bid) {
      var b = document.getElementById(bid);
      if (b) b.classList.remove('hidden');
    });
    state.activeCharId = c.id;

    var coverImg = document.getElementById('detail-cover-img');
    var safeCover = getSafeImageUrl(c.coverUrl);
    if (coverImg) {
      coverImg.src = safeCover || '';
      coverImg.classList.toggle('hidden', !safeCover);
    }

    var avBox = document.getElementById('detail-avatar-box');
    if (avBox) avBox.innerHTML = renderAvatarHtml(c.avatarUrl, c.name, 'Avatar ' + c.name);

    var detailBadge = renderEntitySyncBadgeHtml('character', c.id);
    document.getElementById('detail-name').innerHTML = escapeHtml(c.name) + (detailBadge ? ' ' + detailBadge : '');
    var meta = [c.category || 'Nhân vật', 'Tác giả: ' + (c.authorName || 'Sublime'), formatNumber(c.chatCount || 0) + ' lượt chat'];
    if (c.type === 'html') meta.push('Thẻ HTML');
    if (c.isVipOnly) meta.push('Yêu cầu VIP');
    if (c.tokenPrice > 0) meta.push('Mở khóa ' + c.tokenPrice + ' Kim cương');
    document.getElementById('detail-meta').textContent = meta.join(' · ');

    document.getElementById('detail-description').textContent = c.shortDescription || '';
    document.getElementById('detail-personality').textContent = c.personality || 'Chưa cập nhật';
    document.getElementById('detail-lore').textContent = c.worldLore || 'Chưa cập nhật';

    var htmlWrap = document.getElementById('detail-html-wrap');
    var htmlFrame = document.getElementById('detail-html-frame');
    var htmlTabBtn = document.getElementById('detail-tab-html-btn');
    var hasHtml = Boolean(c.htmlTemplate);
    if (htmlTabBtn) htmlTabBtn.classList.toggle('hidden', !hasHtml);
    if (hasHtml) {
      htmlWrap.classList.remove('hidden');
      htmlFrame.srcdoc = buildSandboxedSrcDoc(c.htmlTemplate, c.avatarUrl);
    } else {
      htmlWrap.classList.add('hidden');
      if (state.detailTab === 'html') state.detailTab = 'about';
    }

    document.querySelectorAll('[data-detail-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-detail-tab') === state.detailTab);
    });
    ['about', 'html', 'comments'].forEach(function (dt) {
      var panel = document.getElementById('detail-panel-' + dt);
      if (panel) panel.classList.toggle('hidden', state.detailTab !== dt);
    });

    var liked = state.likes.indexOf(c.id) !== -1;
    var saved = state.saves.indexOf(c.id) !== -1;
    document.getElementById('detail-like-btn').textContent = (liked ? '♥ ' : '♡ ') + formatNumber(c.likeCount || 0);
    document.getElementById('detail-save-btn').textContent = saved ? '★ Đã lưu' : '☆ Lưu';

    var ownerActions = document.getElementById('detail-owner-actions');
    var canManage = canManageChar(c);
    ownerActions.innerHTML = canManage
      ? '<button type="button" class="popover-item" role="menuitem" id="detail-edit-btn">Sửa nhân vật</button>' +
        '<button type="button" class="popover-item popover-item--danger" role="menuitem" id="detail-delete-btn">Xóa nhân vật</button>'
      : '<button type="button" class="popover-item" role="menuitem" data-open-author="' + escapeHtml(c.authorId || 'owner-sublime') + '">Trang tác giả</button>';

    var comments = c.comments || [];
    document.getElementById('detail-comment-count').textContent = comments.length + ' bình luận';
    document.getElementById('detail-comments-list').innerHTML = comments.length
      ? comments.map(function (cm, cmIdx) {
          var canDelCm = isAdminCaller() || cm.authorId === state.currentUser.uid || cm.authorName === state.currentUser.displayName;
          return (
            '<div class="card-soft stack-sm">' +
            '<div class="row-between"><strong>' + escapeHtml(cm.authorName) + '</strong>' +
            '<div class="row"><span class="meta-line">' + escapeHtml(cm.rating + ' sao · ' + cm.createdAt) + '</span>' +
            (canDelCm ? '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle" data-del-comment="' + cmIdx + '">Xóa</button>' : '') +
            '</div></div>' +
            '<div class="text-sm">' + escapeHtml(cm.content) + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-state">Chưa có bình luận nào. Hãy là người đầu tiên nhận xét!</div>';
  }

  function getSortedAiThreadChars() {
    var chattedIds = Object.keys(state.chats || {}).filter(function (cid) {
      return getChatMessages(cid).length > 0;
    });
    var list = chattedIds.map(getChar).filter(Boolean);
    var seen = {};
    list.forEach(function (item) { seen[item.id] = true; });
    if (state.activeCharId && !seen[state.activeCharId]) {
      var activeCh = getChar(state.activeCharId);
      if (activeCh) {
        list.unshift(activeCh);
        seen[activeCh.id] = true;
      }
    }
    (state.characters || []).forEach(function (ch) {
      if (list.length >= 12) return;
      if (ch && !seen[ch.id]) {
        list.push(ch);
        seen[ch.id] = true;
      }
    });
    return list;
  }

  function renderAiThreadRowsHtml(chars, activeId, withMenu) {
    return chars.map(function (c) {
      var msgs = getChatMessages(c.id);
      var last = msgs.length ? msgs[msgs.length - 1].content : (c.greetings && c.greetings[0]) || 'Bắt đầu trò chuyện';
      var lastTime = msgs.length ? (msgs[msgs.length - 1].createdAt || '') : '';
      var isAct = activeId && c.id === activeId;
      var menuHtml = '';
      if (withMenu) {
        var bMenuId = 'bot-menu-' + (++_menuSeq);
        menuHtml =
          '<div class="menu-anchor shrink-0">' +
          '<button type="button" class="icon-btn icon-btn--plain inbox-more-btn" data-menu-toggle="' + bMenuId + '" aria-label="Tùy chọn hội thoại" aria-expanded="false">⋯</button>' +
          '<div id="' + bMenuId + '" class="popover-panel hidden" role="menu">' +
          '<button type="button" class="popover-item" role="menuitem" data-open-chat="' + escapeHtml(c.id) + '">Mở trò chuyện</button>' +
          '<button type="button" class="popover-item" role="menuitem" data-open-char="' + escapeHtml(c.id) + '">Hồ sơ nhân vật</button>' +
          '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-bot-chat="' + escapeHtml(c.id) + '">Xóa lịch sử</button>' +
          '</div></div>';
      }
      return (
        '<div class="inbox-row' + (isAct ? ' is-active' : '') + '">' +
        '<button type="button" class="inbox-row-main" data-open-chat="' + escapeHtml(c.id) + '">' +
        '<div class="avatar-sm inbox-avatar">' + renderAvatarHtml(c.avatarUrl, c.name, 'Avatar ' + c.name) + '</div>' +
        '<div class="flex-fill min-w-0">' +
        '<div class="inbox-row-top"><strong class="inbox-row-title">' + escapeHtml(c.name) + '</strong>' +
        (lastTime ? '<span class="meta-line shrink-0 tabular">' + escapeHtml(lastTime) + '</span>' : '') + '</div>' +
        '<p class="inbox-row-preview truncate">' + escapeHtml(last) + '</p>' +
        '</div></button>' +
        menuHtml +
        '</div>'
      );
    }).join('');
  }

  function renderMessages() {
    var msgSection = document.getElementById('view-messages');
    var showMobileThread = Boolean(state.mobileThreadOpen && (state.msgTab === 'dms' || state.msgTab === 'groups'));
    if (msgSection) {
      var hasActiveThread = state.msgTab === 'dms' ? state.dms.length > 0 : (state.msgTab === 'groups' ? state.groups.length > 0 : false);
      if (!hasActiveThread && (state.msgTab === 'dms' || state.msgTab === 'groups')) state.mobileThreadOpen = false;
      msgSection.classList.toggle('is-mobile-thread-open', Boolean(state.mobileThreadOpen && hasActiveThread));
    }

    if (state.msgTab === 'notifications') state.msgTab = 'bots';
    document.querySelectorAll('[data-msg-tab]').forEach(function (b) {
      var active = b.getAttribute('data-msg-tab') === state.msgTab;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.getElementById('messages-bots-panel').classList.toggle('hidden', state.msgTab !== 'bots');
    document.getElementById('messages-dms-panel').classList.toggle('hidden', state.msgTab !== 'dms');
    document.getElementById('messages-groups-panel').classList.toggle('hidden', state.msgTab !== 'groups');

    if (state.msgTab === 'bots') {
      var chars = getSortedAiThreadChars();
      var previewChar = getChar(state.activeCharId) || chars[0];
      var previewMsgs = previewChar ? getChatMessages(previewChar.id).slice(-6) : [];
      var botsPanel = document.getElementById('messages-bots-panel');
      if (!chars.length) {
        botsPanel.innerHTML = '<div class="empty-state">Chưa có cuộc trò chuyện AI nào.</div>';
      } else {
        botsPanel.innerHTML =
          '<div class="bots-desktop-split">' +
          '<div class="inbox-list bots-desktop-list">' +
          renderAiThreadRowsHtml(chars, previewChar ? previewChar.id : '', true) +
          '</div>' +
          '<div class="bots-desktop-preview">' +
          (previewChar
            ? '<div class="chat-header msg-thread-header"><div class="chat-room-peer">' +
              '<div class="avatar-sm">' + renderAvatarHtml(previewChar.avatarUrl, previewChar.name, previewChar.name) + '</div>' +
              '<div class="min-w-0"><strong class="truncate block">' + escapeHtml(previewChar.name) + '</strong>' +
              '<div class="meta-line truncate-meta">' + escapeHtml(previewChar.tagline || 'Nhân vật AI Sublime') + '</div></div></div>' +
              '<button type="button" class="btn btn-primary btn-sm shrink-0" data-open-chat="' + escapeHtml(previewChar.id) + '">Mở phòng chat</button></div>' +
              '<div class="chat-log">' +
              (previewMsgs.length
                ? previewMsgs.map(function (pm) {
                    var isPmUser = pm.role === 'user';
                    return '<div class="chat-turn ' + (isPmUser ? 'chat-turn--user' : 'chat-turn--bot') + '"><div class="chat-turn-content"><div class="chat-turn-bubble">' + escapeHtml(pm.content || '') + '</div></div></div>';
                  }).join('')
                : '<div class="empty-state">Nhấn "Mở phòng chat" để bắt đầu trò chuyện cùng ' + escapeHtml(previewChar.name) + '.</div>') +
              '</div>'
            : '<div class="empty-state">Chọn một nhân vật AI ở danh sách bên trái.</div>') +
          '</div>' +
          '</div>';
      }
    } else if (state.msgTab === 'dms') {
      var dmList = document.getElementById('dm-thread-list');
      dmList.innerHTML = state.dms.length
        ? state.dms.map(function (dm) {
            var dMsgs = Array.isArray(dm.messages) ? dm.messages : [];
            var last = dMsgs.length ? dMsgs[dMsgs.length - 1] : null;
            var dMenuId = 'dm-menu-' + (++_menuSeq);
            var hasDmPending = dMsgs.some(function (m) { return m && (m.syncStatus === 'pending' || hasPendingOrConflictEntity('message', m.id)); });
            return (
              '<div class="inbox-row' + (dm.id === state.activeDmId ? ' is-active' : '') + '">' +
              '<button type="button" class="inbox-row-main" data-open-dm="' + escapeHtml(dm.id) + '">' +
              '<div class="avatar-sm inbox-avatar">' + escapeHtml(firstLetter(dm.peerName)) + '</div>' +
              '<div class="flex-fill min-w-0">' +
              '<div class="inbox-row-top"><strong class="inbox-row-title">' + escapeHtml(dm.peerName) + '</strong>' +
              (hasDmPending ? '<span class="sync-badge sync-badge--pending shrink-0">Chờ đồng bộ</span>' : (dm.unread ? '<span class="nav-count shrink-0">' + dm.unread + '</span>' : (dm.updatedAt ? '<span class="meta-line shrink-0">' + escapeHtml(dm.updatedAt) + '</span>' : ''))) + '</div>' +
              '<p class="inbox-row-preview truncate">' + escapeHtml(last ? (last.sender === 'me' ? 'Bạn: ' + last.text : last.text) : 'Chưa có tin nhắn') + '</p>' +
              '</div></button>' +
              '<div class="menu-anchor shrink-0">' +
              '<button type="button" class="icon-btn icon-btn--plain inbox-more-btn" data-menu-toggle="' + dMenuId + '" aria-label="Tùy chọn tin nhắn" aria-expanded="false">⋯</button>' +
              '<div id="' + dMenuId + '" class="popover-panel hidden" role="menu">' +
              '<button type="button" class="popover-item" role="menuitem" data-open-dm="' + escapeHtml(dm.id) + '">Mở hội thoại</button>' +
              '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-dm="' + escapeHtml(dm.id) + '">Xóa hội thoại</button>' +
              '</div></div></div>'
            );
          }).join('') +
          '<div class="inbox-list-action"><button type="button" class="btn btn-sm btn-ghost" data-trigger-new-dm="1">+ Nhắn thành viên mới</button></div>'
        : '<div class="inbox-empty"><span>Chưa có tin nhắn riêng nào.</span><button type="button" class="btn btn-primary btn-sm" data-trigger-new-dm="1">+ Nhắn thành viên</button></div>';
      var activeDm = state.dms.find(function (d) { return d.id === state.activeDmId; }) || state.dms[0];
      var dmDelHeaderBtn = document.getElementById('dm-delete-btn');
      var dmPeerAvatar = document.getElementById('dm-peer-avatar');
      var dmForm = document.getElementById('dm-chat-form');
      if (dmDelHeaderBtn) dmDelHeaderBtn.classList.toggle('hidden', !activeDm);
      if (dmForm) dmForm.classList.toggle('hidden', !activeDm);
      if (activeDm) {
        var activeDmMsgs = Array.isArray(activeDm.messages) ? activeDm.messages : [];
        state.activeDmId = activeDm.id;
        if (dmPeerAvatar) dmPeerAvatar.textContent = firstLetter(activeDm.peerName);
        document.getElementById('dm-peer-name').textContent = activeDm.peerName;
        document.getElementById('dm-peer-meta').textContent = (STAFF_LABEL[activeDm.peerRole || 'none'] || 'Thành viên') + ' · ' + (activeDm.updatedAt || 'Hôm nay');
        var dmLog = document.getElementById('dm-chat-log');
        dmLog.innerHTML = activeDmMsgs.length
          ? activeDmMsgs.map(function (m, mIdx) {
              var msgSyncHtml = renderEntitySyncBadgeHtml('message', m.id, m.syncStatus);
              return (
                '<div class="chat-msg-wrap ' + (m.sender === 'me' ? 'chat-msg-wrap--user' : 'chat-msg-wrap--bot') + '">' +
                '<div class="chat-msg ' + (m.sender === 'me' ? 'chat-msg-user' : 'chat-msg-bot') + '">' + escapeHtml(m.text) + '</div>' +
                '<div class="chat-msg-meta"><span>' + escapeHtml(m.time || '') + '</span>' + msgSyncHtml +
                '<button type="button" class="chat-msg-del" data-del-dm-msg="' + mIdx + '">Xóa</button></div></div>'
              );
            }).join('')
          : '<div class="empty-state">Bắt đầu cuộc trò chuyện với ' + escapeHtml(activeDm.peerName) + '.</div>';
        dmLog.scrollTop = dmLog.scrollHeight;
      } else {
        if (dmPeerAvatar) dmPeerAvatar.textContent = '?';
        document.getElementById('dm-peer-name').textContent = 'Chọn cuộc trò chuyện';
        document.getElementById('dm-peer-meta').textContent = 'Tin nhắn trực tiếp';
        document.getElementById('dm-chat-log').innerHTML = '<div class="inbox-empty"><span>Chưa có cuộc trò chuyện nào được chọn.</span><button type="button" class="btn btn-primary btn-sm" data-trigger-new-dm="1">+ Nhắn thành viên</button></div>';
      }
    } else if (state.msgTab === 'groups') {
      var grpList = document.getElementById('group-thread-list');
      grpList.innerHTML = state.groups.length
        ? state.groups.map(function (g) {
            var gMsgs = Array.isArray(g.messages) ? g.messages : [];
            var last = gMsgs.length ? gMsgs[gMsgs.length - 1] : null;
            var gMenuId = 'grp-menu-' + (++_menuSeq);
            var hasGrpPending = gMsgs.some(function (m) { return m && (m.syncStatus === 'pending' || hasPendingOrConflictEntity('message', m.id)); });
            return (
              '<div class="inbox-row' + (g.id === state.activeGroupId ? ' is-active' : '') + '">' +
              '<button type="button" class="inbox-row-main" data-open-group="' + escapeHtml(g.id) + '">' +
              '<div class="avatar-sm inbox-avatar">' + escapeHtml(firstLetter(g.name)) + '</div>' +
              '<div class="flex-fill min-w-0">' +
              '<div class="inbox-row-top"><strong class="inbox-row-title">' + escapeHtml(g.name) + '</strong>' +
              (hasGrpPending ? '<span class="sync-badge sync-badge--pending shrink-0">Chờ đồng bộ</span>' : '<span class="meta-line shrink-0 tabular">' + (g.members || []).length + ' TV</span>') + '</div>' +
              '<p class="inbox-row-preview truncate">' + escapeHtml(last ? last.sender + ': ' + last.text : (g.description || 'Chưa có tin nhắn')) + '</p>' +
              '</div></button>' +
              '<div class="menu-anchor shrink-0">' +
              '<button type="button" class="icon-btn icon-btn--plain inbox-more-btn" data-menu-toggle="' + gMenuId + '" aria-label="Tùy chọn nhóm" aria-expanded="false">⋯</button>' +
              '<div id="' + gMenuId + '" class="popover-panel hidden" role="menu">' +
              '<button type="button" class="popover-item" role="menuitem" data-open-group="' + escapeHtml(g.id) + '">Mở nhóm chat</button>' +
              '<button type="button" class="popover-item" role="menuitem" data-group-info="' + escapeHtml(g.id) + '">Thông tin &amp; thành viên</button>' +
              '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-group="' + escapeHtml(g.id) + '">Xóa nhóm</button>' +
              '</div></div></div>'
            );
          }).join('') +
          '<div class="inbox-list-action"><button type="button" class="btn btn-sm btn-ghost" data-trigger-new-group="1">+ Tạo nhóm chat mới</button></div>'
        : '<div class="inbox-empty"><span>Chưa có nhóm chat nào.</span><button type="button" class="btn btn-primary btn-sm" data-trigger-new-group="1">+ Tạo nhóm chat</button></div>';
      var activeGrp = state.groups.find(function (g) { return g.id === state.activeGroupId; }) || state.groups[0];
      var grpDelHeaderBtn = document.getElementById('group-delete-btn');
      var grpInfoHeaderBtn = document.getElementById('group-info-btn');
      var grpPeerInfoBtn = document.getElementById('group-header-info-btn');
      var grpAvatarEl = document.getElementById('group-active-avatar');
      var grpForm = document.getElementById('group-chat-form');
      if (grpDelHeaderBtn) grpDelHeaderBtn.classList.toggle('hidden', !activeGrp);
      if (grpInfoHeaderBtn) grpInfoHeaderBtn.classList.toggle('hidden', !activeGrp);
      if (grpPeerInfoBtn) grpPeerInfoBtn.disabled = !activeGrp;
      if (grpForm) grpForm.classList.toggle('hidden', !activeGrp);
      if (activeGrp) {
        var activeGrpMsgs = Array.isArray(activeGrp.messages) ? activeGrp.messages : [];
        state.activeGroupId = activeGrp.id;
        if (grpAvatarEl) grpAvatarEl.textContent = firstLetter(activeGrp.name);
        document.getElementById('group-active-name').textContent = activeGrp.name;
        document.getElementById('group-active-meta').textContent = (Array.isArray(activeGrp.members) ? activeGrp.members : []).length + ' thành viên' + (activeGrp.description ? ' · ' + activeGrp.description : '');
        var gLog = document.getElementById('group-chat-log');
        gLog.innerHTML = activeGrpMsgs.length
          ? activeGrpMsgs.map(function (m, mIdx) {
              var isMe = m.sender === state.currentUser.displayName;
              var grpSyncHtml = renderEntitySyncBadgeHtml('message', m.id, m.syncStatus);
              return (
                '<div class="chat-msg-wrap ' + (isMe ? 'chat-msg-wrap--user' : 'chat-msg-wrap--bot') + '">' +
                '<div class="chat-msg ' + (isMe ? 'chat-msg-user' : 'chat-msg-bot') + '"><strong>' + escapeHtml(m.sender) + ':</strong> ' + escapeHtml(m.text) + '</div>' +
                '<div class="chat-msg-meta"><span>' + escapeHtml(m.time || '') + '</span>' + grpSyncHtml +
                '<button type="button" class="chat-msg-del" data-del-group-msg="' + mIdx + '">Xóa</button></div></div>'
              );
            }).join('')
          : '<div class="empty-state">Nhóm chưa có tin nhắn nào.</div>';
        gLog.scrollTop = gLog.scrollHeight;
      } else {
        if (grpAvatarEl) grpAvatarEl.textContent = '#';
        document.getElementById('group-active-name').textContent = 'Chọn nhóm chat';
        document.getElementById('group-active-meta').textContent = 'Nhóm cộng đồng';
        document.getElementById('group-chat-log').innerHTML = '<div class="inbox-empty"><span>Chưa có nhóm chat nào được chọn.</span><button type="button" class="btn btn-primary btn-sm" data-trigger-new-group="1">+ Tạo nhóm chat</button></div>';
      }
    }
  }

  function formatFileSize(bytes) {
    var b = Number(bytes) || 0;
    if (b <= 0) return '';
    if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' MB';
    return Math.max(1, Math.round(b / 1024)) + ' KB';
  }

  function getSafeMediaUrl(raw, kind) {
    if (!raw || typeof raw !== 'string') return '';
    var s = raw.trim();
    if (!s) return '';
    if (s.indexOf('./assets/') === 0 || s.indexOf('/assets/') === 0 || s.indexOf('assets/') === 0) return s;
    if (kind === 'image' && /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(s)) return s;
    if (kind === 'video' && /^data:video\/(?:mp4|webm|ogg|quicktime);base64,/i.test(s)) return s;
    if (kind === 'file' && /^data:(?:application\/pdf|text\/plain|text\/csv|application\/zip|application\/json|application\/msword|application\/vnd\.openxmlformats-[a-z0-9.+-]+);base64,/i.test(s)) return s;
    try {
      var parsed = new URL(s);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch (_e) {}
    return '';
  }

  function normalizeNotification(n) {
    var src = n && typeof n === 'object' ? n : {};
    return {
      id: src.id || uid('nt'),
      title: String(src.title || 'Thông báo'),
      message: String(src.message || ''),
      read: Boolean(src.read),
      createdAt: String(src.createdAt || 'Vừa xong'),
      authorId: src.authorId || '',
      images: Array.isArray(src.images) ? src.images : [],
      videos: Array.isArray(src.videos) ? src.videos : [],
      files: Array.isArray(src.files) ? src.files : [],
      allowComments: src.allowComments !== false,
      comments: Array.isArray(src.comments) ? src.comments : []
    };
  }

  function collectCommentsActivity() {
    var items = [];
    (state.characters || []).forEach(function (c) {
      (c.comments || []).forEach(function (cm) {
        items.push({
          id: cm.id || uid('cm'),
          kind: 'character',
          targetId: c.id,
          targetName: c.name,
          authorName: cm.authorName || 'Thành viên',
          content: cm.content || '',
          createdAt: cm.createdAt || 'Gần đây'
        });
      });
    });
    (state.forumPosts || []).forEach(function (p) {
      items.push({
        id: p.id,
        kind: 'forum',
        targetId: p.id,
        targetName: p.title || 'Bài viết cộng đồng',
        authorName: p.authorName || 'Thành viên',
        content: p.content || '',
        createdAt: p.createdAt || 'Gần đây'
      });
    });
    (state.notifications || []).forEach(function (rawN) {
      var n = normalizeNotification(rawN);
      n.comments.forEach(function (cm) {
        items.push({
          id: cm.id || uid('nc'),
          kind: 'notification',
          targetId: n.id,
          targetName: n.title,
          authorName: cm.authorName || 'Thành viên',
          content: cm.content || '',
          createdAt: cm.createdAt || 'Vừa xong'
        });
      });
    });
    return items;
  }

  function renderNotificationCardHtml(rawN) {
    var n = normalizeNotification(rawN);
    var canManage = isAdminCaller() || (n.authorId && state.currentUser && n.authorId === state.currentUser.uid);
    var safeImgs = n.images.map(function (im) {
      var url = getSafeMediaUrl(typeof im === 'string' ? im : (im && im.url), 'image');
      var name = typeof im === 'string' ? 'Ảnh thông báo' : (im && im.name) || 'Ảnh thông báo';
      return url ? { url: url, name: name } : null;
    }).filter(Boolean);
    var safeVids = n.videos.map(function (v) {
      var url = getSafeMediaUrl(typeof v === 'string' ? v : (v && v.url), 'video');
      var name = typeof v === 'string' ? 'Video thông báo' : (v && v.name) || 'Video thông báo';
      return url ? { url: url, name: name } : null;
    }).filter(Boolean);
    var safeFiles = n.files.map(function (f) {
      var url = getSafeMediaUrl(f && f.url, 'file');
      return url ? { url: url, name: (f && f.name) || 'Tệp đính kèm', sizeLabel: (f && f.sizeLabel) || '' } : null;
    }).filter(Boolean);

    var mediaHtml = '';
    if (safeImgs.length) {
      mediaHtml += '<div class="notif-media-grid">' + safeImgs.map(function (im) {
        return '<img src="' + escapeHtml(im.url) + '" alt="' + escapeHtml(im.name) + '" class="notif-media-img" data-open-notif-img="' + escapeHtml(im.url) + '" referrerpolicy="no-referrer" />';
      }).join('') + '</div>';
    }
    if (safeVids.length) {
      mediaHtml += safeVids.map(function (v) {
        return '<video src="' + escapeHtml(v.url) + '" class="notif-video" controls playsinline preload="metadata"></video>';
      }).join('');
    }
    if (safeFiles.length) {
      mediaHtml += '<div class="stack-sm">' + safeFiles.map(function (f) {
        return (
          '<div class="notif-file-card">' +
          '<div class="min-w-0"><strong class="truncate block">' + escapeHtml(f.name) + '</strong>' +
          (f.sizeLabel ? '<span class="meta-line">' + escapeHtml(f.sizeLabel) + '</span>' : '') + '</div>' +
          '<a class="btn btn-sm shrink-0" href="' + escapeHtml(f.url) + '" download="' + escapeHtml(f.name) + '" target="_blank" rel="noopener noreferrer">Tải về</a>' +
          '</div>'
        );
      }).join('') + '</div>';
    }

    var commentsHtml = '';
    if (n.allowComments) {
      commentsHtml =
        '<div class="notif-comments">' +
        '<div class="row-between"><span class="meta-line">Bình luận (' + n.comments.length + ')</span></div>' +
        (n.comments.length
          ? n.comments.map(function (cm) {
              var canDelCm = isAdminCaller() || (state.currentUser && cm.authorName === state.currentUser.displayName);
              return (
                '<div class="notif-comment-item">' +
                '<div class="min-w-0"><strong>' + escapeHtml(cm.authorName || 'Thành viên') + '</strong>' +
                '<span class="meta-line"> · ' + escapeHtml(cm.createdAt || '') + '</span>' +
                '<div class="text-sm">' + escapeHtml(cm.content || '') + '</div></div>' +
                (canDelCm ? '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle shrink-0" data-del-notif-comment="' + escapeHtml(n.id) + '|' + escapeHtml(cm.id) + '">Xóa</button>' : '') +
                '</div>'
              );
            }).join('')
          : '<div class="meta-line">Chưa có bình luận nào.</div>') +
        '<div class="row"><input class="input flex-input" maxlength="300" data-notif-comment-input="' + escapeHtml(n.id) + '" placeholder="Viết bình luận..." />' +
        '<button type="button" class="btn btn-primary btn-sm shrink-0" data-submit-notif-comment="' + escapeHtml(n.id) + '">Gửi</button></div>' +
        '</div>';
    } else {
      commentsHtml = '<div class="notif-comments"><span class="meta-line">Bình luận đã tắt cho thông báo này.</span></div>';
    }

    return (
      '<article class="card-soft stack-sm notif-item ' + (n.read ? 'is-read' : 'is-unread') + '">' +
      '<div class="row-between"><div class="min-w-0"><strong class="truncate block">' + escapeHtml(n.title) + '</strong>' +
      '<span class="meta-line">' + escapeHtml(n.createdAt) + (n.read ? '' : ' · Mới') + '</span></div>' +
      '<div class="row shrink-0">' +
      (canManage ? '<button type="button" class="btn btn-sm" data-toggle-notif-comments="' + escapeHtml(n.id) + '">' + (n.allowComments ? 'Tắt BL' : 'Bật BL') + '</button>' : '') +
      (!n.read ? '<button type="button" class="btn btn-sm" data-notif-mark-read="' + escapeHtml(n.id) + '">Đã đọc</button>' : '') +
      '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle" data-del-notif="' + escapeHtml(n.id) + '">Xóa</button>' +
      '</div></div>' +
      '<div class="text-sm">' + escapeHtml(n.message) + '</div>' +
      mediaHtml +
      commentsHtml +
      '</article>'
    );
  }

  function renderNotifActivityBody(tab, limit) {
    var safeTab = ['notifications', 'follows', 'comments', 'likes', 'saves'].indexOf(tab) !== -1 ? tab : 'notifications';
    if (safeTab === 'notifications') {
      var list = state.notifications || [];
      var shown = limit > 0 ? list.slice(0, limit) : list;
      return (
        '<div class="notif-head"><strong>Thông báo (' + list.length + ')</strong><div class="row">' +
        (isAdminCaller() ? '<button type="button" class="btn btn-primary btn-sm" data-open-notif-compose="1">+ Đăng</button>' : '') +
        (list.length ? '<button type="button" class="btn btn-sm" id="mark-all-notifs-btn">Đánh dấu đã đọc</button>' : '') +
        (list.length ? '<button type="button" class="btn btn-sm btn-danger" id="clear-all-notifs-btn">Xóa tất cả</button>' : '') +
        '</div></div>' +
        (shown.length
          ? '<div class="stack-sm">' + shown.map(renderNotificationCardHtml).join('') + '</div>'
          : '<div class="empty-state">Chưa có thông báo nào.</div>')
      );
    }
    if (safeTab === 'follows') {
      var followedUsers = (state.follows || []).map(function (uidVal) {
        return state.users.find(function (u) { return u.uid === uidVal; }) || null;
      }).filter(Boolean);
      var shownF = limit > 0 ? followedUsers.slice(0, limit) : followedUsers;
      return shownF.length
        ? '<div class="stack-sm">' + shownF.map(function (au) {
            var count = state.characters.filter(function (c) { return c.authorId === au.uid; }).length;
            return (
              '<div class="card-soft row-between">' +
              '<div class="row min-w-0"><div class="avatar-sm shrink-0">' + renderAvatarHtml(au.avatarUrl, au.displayName, au.displayName) + '</div>' +
              '<div class="min-w-0"><strong class="truncate block">' + escapeHtml(au.displayName) + '</strong>' +
              '<div class="meta-line">' + escapeHtml(TIER_LABEL[au.tier] || 'Creator') + ' · ' + count + ' nhân vật</div></div></div>' +
              '<div class="row shrink-0"><button type="button" class="btn btn-sm" data-open-author="' + escapeHtml(au.uid) + '">Xem</button>' +
              '<button type="button" class="btn btn-sm" data-unfollow-uid="' + escapeHtml(au.uid) + '">Bỏ theo dõi</button></div>' +
              '</div>'
            );
          }).join('') + '</div>'
        : '<div class="empty-state">Bạn chưa theo dõi tác giả nào.</div>';
    }
    if (safeTab === 'comments') {
      var cms = collectCommentsActivity();
      var shownC = limit > 0 ? cms.slice(0, limit) : cms;
      return shownC.length
        ? '<div class="stack-sm">' + shownC.map(function (cm) {
            var actionBtn = cm.kind === 'character'
              ? '<button type="button" class="btn btn-sm shrink-0" data-open-char="' + escapeHtml(cm.targetId) + '">Xem</button>'
              : (cm.kind === 'forum'
                ? '<button type="button" class="btn btn-sm shrink-0" data-nav="explore">Xem</button>'
                : '<button type="button" class="btn btn-sm shrink-0" data-open-notif-page="notifications">Xem</button>');
            return (
              '<div class="card-soft row-between">' +
              '<div class="min-w-0"><strong>' + escapeHtml(cm.authorName) + '</strong>' +
              '<span class="meta-line"> bình luận tại <em>' + escapeHtml(cm.targetName) + '</em> · ' + escapeHtml(cm.createdAt) + '</span>' +
              '<div class="text-sm">' + escapeHtml(cm.content) + '</div></div>' +
              actionBtn +
              '</div>'
            );
          }).join('') + '</div>'
        : '<div class="empty-state">Chưa có bình luận nào.</div>';
    }
    if (safeTab === 'likes') {
      var likedChars = (state.likes || []).map(getChar).filter(Boolean);
      var shownL = limit > 0 ? likedChars.slice(0, limit) : likedChars;
      return shownL.length
        ? '<div class="grid-chars">' + shownL.map(function (lc) { return renderCharacterCardHtml(lc); }).join('') + '</div>'
        : '<div class="empty-state">Bạn chưa thả tim nhân vật nào.</div>';
    }
    var savedChars = (state.saves || []).map(getChar).filter(Boolean);
    var shownS = limit > 0 ? savedChars.slice(0, limit) : savedChars;
    return shownS.length
      ? '<div class="grid-chars">' + shownS.map(function (sc) { return renderCharacterCardHtml(sc, 'saved'); }).join('') + '</div>'
      : '<div class="empty-state">Chưa có nhân vật nào được lưu.</div>';
  }

  function renderNotificationsPage() {
    var sub = ['notifications', 'follows', 'comments', 'likes', 'saves'].indexOf(state.notifSubTab) !== -1
      ? state.notifSubTab
      : 'notifications';
    state.notifSubTab = sub;
    var composeBtn = document.getElementById('notif-page-compose-btn');
    if (composeBtn) composeBtn.classList.toggle('hidden', !isAdminCaller());
    document.querySelectorAll('#notif-page-tabs [data-notif-subtab]').forEach(function (b) {
      var act = b.getAttribute('data-notif-subtab') === sub;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    var body = document.getElementById('notif-page-body');
    if (body) body.innerHTML = renderNotifActivityBody(sub, 0);
  }

  function openCreateNotificationModal() {
    var staged = { images: [], videos: [], files: [] };
    openGenericModal(
      'Đăng thông báo mới',
      '<div class="stack-sm">' +
      '<input id="nc-title" class="input" maxlength="120" placeholder="Tiêu đề thông báo..." />' +
      '<textarea id="nc-msg" class="textarea" maxlength="2000" placeholder="Nội dung thông báo..."></textarea>' +
      '<div class="two-col">' +
      '<label class="btn btn-sm pointer">Chọn ảnh<input id="nc-img-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="hidden" /></label>' +
      '<label class="btn btn-sm pointer">Chọn video<input id="nc-vid-file" type="file" accept="video/mp4,video/webm,video/ogg" class="hidden" /></label>' +
      '</div>' +
      '<div class="two-col">' +
      '<label class="btn btn-sm pointer">Đính kèm file<input id="nc-any-file" type="file" accept=".pdf,.txt,.csv,.zip,.json,.doc,.docx,.xls,.xlsx" class="hidden" /></label>' +
      '<input id="nc-media-url" class="input" type="url" placeholder="Hoặc dán link ảnh/video/file https://..." />' +
      '</div>' +
      '<div class="row"><button type="button" id="nc-add-url-btn" class="btn btn-sm">Thêm link URL</button>' +
      '<label class="check-line"><input id="nc-allow-comments" type="checkbox" checked /> Cho phép bình luận</label></div>' +
      '<div id="nc-staged-list" class="notif-compose-list"></div>' +
      '</div>',
      '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Hủy</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="nc-submit-btn">Đăng thông báo</button>'
    );

    function renderStaged() {
      var listEl = document.getElementById('nc-staged-list');
      if (!listEl) return;
      var chips = [];
      staged.images.forEach(function (it, i) { chips.push({ kind: 'images', idx: i, label: 'Ảnh: ' + it.name }); });
      staged.videos.forEach(function (it, i) { chips.push({ kind: 'videos', idx: i, label: 'Video: ' + it.name }); });
      staged.files.forEach(function (it, i) { chips.push({ kind: 'files', idx: i, label: 'File: ' + it.name }); });
      listEl.innerHTML = chips.map(function (c) {
        return '<span class="notif-attach-chip">' + escapeHtml(c.label) + ' <button type="button" class="btn-ghost" data-rm-staged="' + c.kind + ':' + c.idx + '">×</button></span>';
      }).join('');
      listEl.querySelectorAll('[data-rm-staged]').forEach(function (btn) {
        btn.onclick = function () {
          var parts = btn.getAttribute('data-rm-staged').split(':');
          staged[parts[0]].splice(Number(parts[1]), 1);
          renderStaged();
        };
      });
    }

    function readLocalAttach(file, bucket, kind, maxBytes) {
      if (!file) return;
      if (file.size > maxBytes) {
        toast('Tệp quá lớn cho bộ nhớ trình duyệt (tối đa ' + formatFileSize(maxBytes) + '). Hãy dán link https://!', 'error');
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var safe = getSafeMediaUrl(String(reader.result || ''), kind);
        if (!safe) {
          toast('Định dạng tệp không được hỗ trợ.', 'error');
          return;
        }
        staged[bucket].push({ url: safe, name: file.name, sizeLabel: formatFileSize(file.size) });
        renderStaged();
      };
      reader.readAsDataURL(file);
    }

    var imgInput = document.getElementById('nc-img-file');
    var vidInput = document.getElementById('nc-vid-file');
    var fileInput = document.getElementById('nc-any-file');
    if (imgInput) imgInput.onchange = function (e) { readLocalAttach(e.target.files[0], 'images', 'image', 1.5 * 1024 * 1024); e.target.value = ''; };
    if (vidInput) vidInput.onchange = function (e) { readLocalAttach(e.target.files[0], 'videos', 'video', 2.5 * 1024 * 1024); e.target.value = ''; };
    if (fileInput) fileInput.onchange = function (e) { readLocalAttach(e.target.files[0], 'files', 'file', 2 * 1024 * 1024); e.target.value = ''; };

    var addUrlBtn = document.getElementById('nc-add-url-btn');
    if (addUrlBtn) {
      addUrlBtn.onclick = function () {
        var urlEl = document.getElementById('nc-media-url');
        var raw = urlEl ? urlEl.value.trim() : '';
        if (!raw) return;
        var lower = raw.toLowerCase();
        var isImg = /\.(png|jpe?g|webp|gif)(\?|#|$)/.test(lower);
        var isVid = /\.(mp4|webm|ogg|mov)(\?|#|$)/.test(lower);
        var kind = isImg ? 'image' : (isVid ? 'video' : 'file');
        var safe = getSafeMediaUrl(raw, kind);
        if (!safe) {
          toast('URL không hợp lệ (chỉ hỗ trợ http/https).', 'error');
          return;
        }
        var label = raw.split('/').pop().split('?')[0] || 'Tệp đính kèm';
        if (isImg) staged.images.push({ url: safe, name: label });
        else if (isVid) staged.videos.push({ url: safe, name: label });
        else staged.files.push({ url: safe, name: label, sizeLabel: 'Liên kết ngoài' });
        urlEl.value = '';
        renderStaged();
      };
    }

    var submitBtn = document.getElementById('nc-submit-btn');
    if (submitBtn) {
      submitBtn.onclick = function () {
        var title = (document.getElementById('nc-title').value || '').trim();
        var msg = (document.getElementById('nc-msg').value || '').trim();
        var allow = Boolean(document.getElementById('nc-allow-comments').checked);
        if (!title || !msg) {
          toast('Vui lòng nhập đầy đủ tiêu đề và nội dung.', 'error');
          return;
        }
        state.notifications.unshift({
          id: uid('nt'),
          title: title,
          message: msg,
          read: false,
          createdAt: 'Vừa xong',
          authorId: state.currentUser ? state.currentUser.uid : '',
          images: staged.images.slice(),
          videos: staged.videos.slice(),
          files: staged.files.slice(),
          allowComments: allow,
          comments: []
        });
        persistAll();
        closeModal('generic-modal');
        toast('Đã đăng thông báo mới!', 'success');
        renderAll();
      };
    }
  }

  function getModuleSpeedLabel(m) {
    if (m && m.speedLabel) return m.speedLabel;
    var tier = m && m.speedTier;
    if (tier === 'instant') return '0.1–1.5s';
    if (tier === 'fast') return '0.5–2.5s';
    if (tier === 'balanced') return '1.0–4.0s';
    return '2.0–5.0s';
  }

  function formatModuleOptionLabel(m) {
    var gems = Math.max(2, Math.min(100, Number(m.gemsCost) || 2));
    return m.name + ' (' + gems + ' KC · ' + getModuleSpeedLabel(m) + ')';
  }

  function renderChatRoom() {
    var c = getChar(state.activeCharId) || state.characters[0];
    if (!c) {
      var emptyLog = document.getElementById('chat-messages-log');
      if (emptyLog) emptyLog.innerHTML = '<div class="empty-state">Chưa có nhân vật nào để trò chuyện. Hãy tạo hoặc chọn một nhân vật ở mục Khám phá.</div>';
      var emptyName = document.getElementById('chat-char-name');
      if (emptyName) emptyName.textContent = 'Chưa chọn nhân vật';
      var emptyAffFill = document.getElementById('chat-affection-fill');
      if (emptyAffFill) emptyAffFill.style.width = '0%';
      var emptyAffText = document.getElementById('chat-affection-text');
      if (emptyAffText) emptyAffText.textContent = 'Hãy quay lại Khám phá để bắt đầu.';
      return;
    }
    state.activeCharId = c.id;

    var desktopThreadsEl = document.getElementById('chat-desktop-threads');
    if (desktopThreadsEl) {
      var threadChars = getSortedAiThreadChars();
      desktopThreadsEl.innerHTML =
        '<div class="chat-desktop-threads-head row-between"><span>Hội thoại AI</span><span class="meta-line tabular">' + threadChars.length + '</span></div>' +
        '<div class="chat-desktop-threads-list">' +
        (threadChars.length
          ? renderAiThreadRowsHtml(threadChars, c.id, false)
          : '<div class="empty-state">Chưa có cuộc trò chuyện nào.</div>') +
        '</div>';
    }

    var existingMsgs = getChatMessages(c.id);
    if (existingMsgs.length === 0) {
      var greeting = (c.greetings && c.greetings[0]) || 'Xin chào! Rất vui được trò chuyện cùng bạn.';
      state.chats[c.id] = [{ id: uid('msg'), role: 'assistant', content: greeting, createdAt: 'Vừa xong' }];
      persistAll();
    }

    var av = getSafeImageUrl(c.avatarUrl);
    var avEl = document.getElementById('chat-char-avatar');
    avEl.innerHTML = av
      ? '<img src="' + escapeHtml(av) + '" alt="Avatar" referrerpolicy="no-referrer" data-fallback="' + escapeHtml(firstLetter(c.name)) + '" />'
      : escapeHtml(firstLetter(c.name));
    document.getElementById('chat-char-name').textContent = c.name;

    var aff = getAffectionInfo(c.id);
    var enabledMods = state.chatModules.filter(function (m) { return m.enabled !== false; });
    var activeMod = enabledMods.find(function (m) { return m.id === state.activeModuleId; }) || enabledMods[0] || state.chatModules[0];
    if (activeMod) state.activeModuleId = activeMod.id;

    var hasMem = Boolean((state.chatMemories[c.id] || '').trim());
    var activePersona = getActivePersona();
    var affPct = Math.max(0, Math.min(100, Math.round((aff.score / 500) * 100)));
    var affTrackEl = document.getElementById('chat-affection-track');
    var affFillEl = document.getElementById('chat-affection-fill');
    var affTextEl = document.getElementById('chat-affection-text');
    var subWrapEl = document.getElementById('chat-char-sub');
    if (affTrackEl) affTrackEl.setAttribute('aria-valuenow', String(aff.score));
    if (affFillEl) affFillEl.style.width = affPct + '%';
    if (affTextEl) affTextEl.textContent = aff.stage + ' · ' + aff.score + '/500';
    if (subWrapEl) {
      subWrapEl.title =
        'Thiện cảm: ' + aff.stage + ' (' + aff.score + '/500) · Mô-đun: ' + (activeMod ? activeMod.name : '✨ Spark') +
        (activePersona ? ' · Vai: ' + activePersona.name : '') +
        (hasMem ? ' · Đã ghi nhớ' : '');
    }

    var personaChip = document.getElementById('chat-persona-chip');
    if (personaChip) {
      personaChip.textContent = 'Nhập vai: ' + (activePersona ? activePersona.name : 'Mặc định');
    }
    var personaSel = document.getElementById('chat-persona-select');
    if (personaSel) {
      personaSel.innerHTML =
        '<option value="">Mặc định (' + escapeHtml(state.currentUser.displayName || 'Bạn') + ')</option>' +
        (state.personas || []).map(function (p) {
          return '<option value="' + escapeHtml(p.id) + '"' + (p.id === state.activePersonaId ? ' selected' : '') + '>' + escapeHtml(p.name) + '</option>';
        }).join('');
    }

    var modSelect = document.getElementById('chat-module-select');
    if (modSelect) {
      modSelect.innerHTML = enabledMods.map(function (m) {
        return '<option value="' + escapeHtml(m.id) + '"' + (m.id === state.activeModuleId ? ' selected' : '') + '>' + escapeHtml(formatModuleOptionLabel(m)) + '</option>';
      }).join('');
    }
    var speedSelect = document.getElementById('chat-speed-select');
    if (speedSelect) {
      speedSelect.value = state.chatSpeed || 'auto';
    }
    var modHint = document.getElementById('chat-module-hint');
    if (modHint && activeMod) {
      var hintGems = Math.max(2, Math.min(100, Number(activeMod.gemsCost) || 2));
      var effectiveSpeed = state.chatSpeed === 'ultra'
        ? '0.1–1.2s (Siêu nhanh)'
        : state.chatSpeed === 'fast'
          ? '0.5–2.5s (Nhanh)'
          : state.chatSpeed === 'max5s'
            ? '2.0–5.0s (Tối đa 5s)'
            : getModuleSpeedLabel(activeMod);
      modHint.textContent = (activeMod.description ? activeMod.description + ' · ' : '') + hintGems + ' Kim cương/lượt · Tốc độ ' + effectiveSpeed;
    }

    var typingEl = document.getElementById('chat-typing-indicator');
    var typingName = document.getElementById('chat-typing-name');
    if (typingName) typingName.textContent = c.name;
    if (typingEl) typingEl.classList.toggle('hidden', !state.isSendingChat);

    var msgsList = getChatMessages(c.id);
    var logEl = document.getElementById('chat-messages-log');
    if (!msgsList.length) {
      logEl.innerHTML =
        '<div class="chat-empty-state">' +
        '<div class="chat-empty-avatar">' + renderAvatarHtml(c.avatarUrl, c.name, c.name) + '</div>' +
        '<strong>' + escapeHtml(c.name) + '</strong>' +
        '<p class="page-sub no-margin">Hãy gửi lời chào đầu tiên để bắt đầu cuộc trò chuyện.</p>' +
        '</div>';
    } else {
      logEl.innerHTML = msgsList.map(function (m, index) {
        var imgsHtml = '';
        if (Array.isArray(m.images) && m.images.length) {
          imgsHtml =
            '<div class="chat-msg-images">' +
            m.images.map(function (img) {
              return '<img src="' + escapeHtml(img.dataUrl) + '" alt="Ảnh đính kèm" referrerpolicy="no-referrer" />';
            }).join('') +
            '</div>';
        }
        var vidHtml = '';
        if (Array.isArray(m.videos) && m.videos.length) {
          vidHtml = m.videos.map(function (v) {
            return '<div class="meta-line mt-6">' + escapeHtml(v.provider || 'Tệp') + ': ' + escapeHtml(v.title || v.url) + '</div>';
          }).join('');
        }
        var isUser = m.role === 'user';
        var avatarHtml = isUser
          ? renderAvatarHtml(state.currentUser.avatarUrl, activePersona ? activePersona.name : state.currentUser.displayName, 'Bạn')
          : renderAvatarHtml(c.avatarUrl, c.name, c.name);
        return (
          '<div class="chat-turn ' + (isUser ? 'chat-turn--user' : 'chat-turn--bot') + '">' +
          '<div class="chat-turn-avatar">' + avatarHtml + '</div>' +
          '<div class="chat-turn-content">' +
          '<div class="chat-turn-bubble">' + escapeHtml(m.content || '') + imgsHtml + vidHtml + '</div>' +
          '<div class="chat-turn-actions"><span>' + escapeHtml(m.createdAt || '') + '</span>' +
          '<button type="button" class="chat-msg-copy" data-copy-msg="' + index + '">Sao chép</button>' +
          '<button type="button" class="chat-msg-del" data-del-chat-msg="' + index + '">Xóa</button></div>' +
          '</div></div>'
        );
      }).join('');
    }
    logEl.scrollTop = logEl.scrollHeight;

    var suggestRow = document.getElementById('chat-suggest-row');
    var lastTurn = msgsList[msgsList.length - 1];
    if (suggestRow) {
      if (!state.isSendingChat && lastTurn && lastTurn.role === 'assistant') {
        var cachedReplies = state.chatQuickReplies && state.chatQuickReplies[lastTurn.id];
        var chips = Array.isArray(cachedReplies) && cachedReplies.length
          ? cachedReplies
          : getDefaultQuickReplies(c, lastTurn);
        suggestRow.innerHTML = chips.map(function (s) {
          return '<button type="button" class="btn btn-sm" data-use-suggest="' + escapeHtml(s) + '">' + escapeHtml(s) + '</button>';
        }).join('');
        suggestRow.classList.remove('hidden');
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(updateHorizontalScrollFades);
      } else {
        suggestRow.classList.add('hidden');
      }
    }

    var continueBtn = document.getElementById('chat-continue-btn');
    if (continueBtn) continueBtn.disabled = state.isSendingChat;

    var pendingEl = document.getElementById('chat-pending-media');
    var totalPending = state.pendingMedia.images.length + state.pendingMedia.videos.length;
    pendingEl.classList.toggle('hidden', totalPending === 0);
    pendingEl.innerHTML =
      state.pendingMedia.images.map(function (img, idx) {
        var safeSrc = getSafeImageUrl(img && img.dataUrl);
        return (
          '<span class="pending-media-thumb">' +
          (safeSrc ? '<img src="' + escapeHtml(safeSrc) + '" alt="Xem trước ảnh #' + (idx + 1) + '" />' : '<span>Ảnh #' + (idx + 1) + '</span>') +
          '<button type="button" class="pending-media-remove" data-remove-pending-img="' + idx + '" aria-label="Xóa ảnh #' + (idx + 1) + '">×</button>' +
          '</span>'
        );
      }).join('') +
      state.pendingMedia.videos.map(function (v, idx) {
        return (
          '<span class="pending-media-chip">' +
          '<span class="truncate">' + escapeHtml(v.title || v.provider || 'Tệp') + '</span>' +
          '<button type="button" class="pending-media-remove-inline" data-remove-pending-vid="' + idx + '" aria-label="Xóa tệp đính kèm">×</button>' +
          '</span>'
        );
      }).join('');
    updateConnectivityUi();
  }

  function renderDailyCheckin() {
    var ckStrip = document.getElementById('checkin-strip');
    var ckBtn = document.getElementById('checkin-claim-btn');
    var ckSub = document.getElementById('checkin-sub');
    var today = getLocalDateKey();
    var ck = state.checkin || { streak: 0, lastDate: '' };
    var claimedToday = ck.lastDate === today;
    var activeStreak = Number(ck.streak) || 0;
    var nextDayNum = claimedToday ? activeStreak : ((activeStreak % 7) + 1);
    if (ckBtn) {
      ckBtn.disabled = claimedToday;
      ckBtn.textContent = claimedToday ? '✓ Đã điểm danh hôm nay' : 'Điểm danh Ngày ' + nextDayNum;
    }
    if (ckSub) {
      ckSub.textContent = claimedToday
        ? 'Chuỗi hiện tại: ' + activeStreak + '/7 ngày · Quay lại vào ngày mai để nhận tiếp'
        : 'Chuỗi hiện tại: ' + activeStreak + '/7 ngày · Chạm Ngày ' + nextDayNum + ' để nhận thưởng';
    }
    if (ckStrip) {
      ckStrip.innerHTML = CHECKIN_REWARDS.map(function (rw) {
        var isDone = rw.day <= activeStreak && (claimedToday || activeStreak < 7);
        var isToday = !claimedToday && rw.day === nextDayNum;
        var cls = 'checkin-day' + (isDone ? ' is-claimed' : isToday ? ' is-today pointer' : '');
        return (
          '<button type="button" class="' + cls + '"' + (isToday ? ' data-checkin-day="' + rw.day + '"' : ' disabled') + '>' +
          '<span class="checkin-day-title">Ngày ' + rw.day + '</span>' +
          '<span class="checkin-day-reward">' + escapeHtml(rw.label) + '</span>' +
          '<span class="checkin-day-status">' + (isDone ? 'Đã nhận' : isToday ? 'Nhận ngay' : 'Chờ mở') + '</span>' +
          '</button>'
        );
      }).join('');
    }
  }

  function makeDeterministicInviteCode(seedStr) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var h = 2166136261;
    var s = String(seedStr || 'sublime-guest');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    var out = '';
    for (var k = 0; k < 6; k++) {
      var idx = Math.abs((h >>> (k * 4)) + k * 7) % chars.length;
      out += chars.charAt(idx);
    }
    return 'SUB-' + out;
  }

  function ensureLocalInviteCode(user) {
    if (!user) return 'SUB-GUEST1';
    if (user.inviteCode && /^[A-Z0-9-]{4,24}$/i.test(user.inviteCode)) {
      var clean = user.inviteCode.trim().toUpperCase();
      user.inviteCode = clean;
      return clean;
    }
    var code = makeDeterministicInviteCode(user.uid || user.email || user.displayName || 'guest');
    user.inviteCode = code;
    return code;
  }

  function getInviteShareLink(code) {
    try {
      var base = location.origin + location.pathname;
      return base + '?ref=' + encodeURIComponent(code);
    } catch (_e) {
      return '?ref=' + encodeURIComponent(code);
    }
  }

  function copyPlainText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast(okMsg, 'success');
      }).catch(function () {
        toast('Không thể sao chép tự động. Mã: ' + text, 'info');
      });
    } else {
      toast('Hãy sao chép thủ công: ' + text, 'info');
    }
  }

  var inviteSyncInFlightUid = '';
  async function syncInviteInfoFromServer() {
    var u = state.currentUser;
    if (!u || u.isGuest || !isHttpOrigin() || !state.authToken || isLocalDemoAccount()) return;
    if (inviteSyncInFlightUid === u.uid) return;
    inviteSyncInFlightUid = u.uid;
    try {
      var data = await apiFetch('/api/referrals/me', { method: 'GET' });
      if (data && data.inviteCode && state.currentUser && state.currentUser.uid === u.uid) {
        state.currentUser.inviteCode = data.inviteCode;
        state.currentUser.invitedByCode = data.invitedByCode || '';
        state.currentUser.invitedCount = Number(data.invitedCount) || 0;
        if (data.inviteRewardsEarned) state.currentUser.inviteRewardsEarned = data.inviteRewardsEarned;
        persistAll();
        updateInvitePanelDom();
      }
    } catch (_e) {
      // Keep local fallback display cleanly
    } finally {
      if (inviteSyncInFlightUid === u.uid) inviteSyncInFlightUid = '';
    }
  }

  function updateInvitePanelDom() {
    var u = state.currentUser || guestAccount;
    var isGuestUser = Boolean(!u || u.isGuest);
    var code = isGuestUser ? '' : ensureLocalInviteCode(u);
    var codeEl = document.getElementById('my-invite-code');
    var countEl = document.getElementById('invite-count-badge');
    var redeemArea = document.getElementById('invite-redeem-area');
    var redeemedNote = document.getElementById('invite-redeemed-note');
    var inputEl = document.getElementById('invite-code-input');

    if (codeEl) codeEl.textContent = isGuestUser ? 'Đăng nhập để nhận mã' : code;
    if (countEl) {
      var cnt = isGuestUser ? 0 : (Number(u.invitedCount) || 0);
      countEl.textContent = 'Đã mời: ' + formatNumber(cnt) + ' bạn';
    }
    var alreadyUsed = !isGuestUser && Boolean(u.invitedByCode);
    if (redeemArea) redeemArea.classList.toggle('hidden', alreadyUsed);
    if (redeemedNote) {
      redeemedNote.classList.toggle('hidden', !alreadyUsed);
      if (alreadyUsed) {
        redeemedNote.textContent = 'Bạn đã áp dụng mã mời ' + u.invitedByCode + '. Cảm ơn bạn đã tham gia cộng đồng!';
      }
    }
    if (!alreadyUsed && inputEl && !inputEl.value.trim()) {
      try {
        var pendingRef = (localStorage.getItem(STORAGE_KEYS.pendingRefCode) || '').trim().toUpperCase();
        if (pendingRef && pendingRef !== code) inputEl.value = pendingRef;
      } catch (_e) {}
    }
  }

  function renderInvitePanel() {
    updateInvitePanelDom();
    syncInviteInfoFromServer();
  }

  function renderMissions() {
    renderDailyCheckin();
    renderInvitePanel();
    var listEl = document.getElementById('missions-list');
    if (!listEl) return;
    if (!state.missions.length) {
      listEl.innerHTML =
        '<div class="card empty-state">' +
        '<p class="page-sub no-margin">Bạn đã xóa tất cả nhiệm vụ hiện tại.</p>' +
        '<button type="button" id="reset-missions-btn" class="btn btn-primary btn-sm">Khôi phục nhiệm vụ mặc định</button>' +
        '</div>';
      return;
    }

    listEl.innerHTML = state.missions.map(function (m) {
      var pct = Math.min(100, Math.round(((m.progress || 0) / Math.max(1, m.target)) * 100));
      var canClaim = m.progress >= m.target && m.status !== 'claimed';
      var rewardText = '+' + m.rewardAmount + (m.rewardType === 'gems' ? ' Kim cương' : ' Xu') + ' · +' + (m.xp || 30) + ' XP';
      return (
        '<div class="mission-row">' +
        '<div class="row-between"><div class="min-w-0"><strong>' + escapeHtml(m.title) + '</strong>' +
        '<div class="meta-line tabular">' + escapeHtml(m.cycle) + ' · ' + escapeHtml(rewardText) + '</div></div>' +
        '<div class="menu-anchor shrink-0">' +
        '<button type="button" class="icon-btn icon-btn--plain" data-menu-toggle="ms-menu-' + escapeHtml(m.id) + '" aria-label="Tùy chọn nhiệm vụ" aria-expanded="false">⋯</button>' +
        '<div id="ms-menu-' + escapeHtml(m.id) + '" class="popover-panel hidden" role="menu">' +
        '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-mission="' + escapeHtml(m.id) + '">Xóa nhiệm vụ</button>' +
        '</div></div></div>' +
        '<p class="page-sub no-margin">' + escapeHtml(m.description) + '</p>' +
        '<div class="row-between"><div class="progress-track flex-1"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
        '<span class="tabular rank-label">' + m.progress + '/' + m.target + '</span>' +
        (m.status === 'claimed'
          ? '<button type="button" class="btn btn-sm" disabled>Đã nhận</button>'
          : canClaim
            ? '<button type="button" class="btn btn-primary btn-sm" data-claim-mission="' + escapeHtml(m.id) + '">Nhận thưởng</button>'
            : '<button type="button" class="btn btn-sm" data-nav="explore">Thực hiện</button>') +
        '</div></div>'
      );
    }).join('');
  }

  function renderShop() {
    var u = state.currentUser;
    var gridEl = document.getElementById('shop-grid');
    if (!gridEl) return;

    var activeTab = state.shopTab || 'all';
    document.querySelectorAll('[data-shop-tab]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-shop-tab') === activeTab);
    });

    if (activeTab === 'inventory') {
      if (!state.inventory.length) {
        gridEl.innerHTML =
          '<div class="card empty-state">' +
          '<p class="page-sub no-margin">Túi đồ của bạn hiện đang trống.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" data-shop-tab="all">Mua sắm ngay</button>' +
          '</div>';
        return;
      }
      gridEl.innerHTML = state.inventory.map(function (inv) {
        var canUse = ['it-gift-box', 'it-xp-boost', 'it-coffee', 'it-rose', 'it-frame-blue', 'it-badge-art'].indexOf(inv.itemId) !== -1;
        return (
          '<article class="shop-card">' +
          '<div class="row-between"><strong class="truncate">' + escapeHtml(inv.name) + '</strong>' +
          '<div class="row"><span class="meta-line tabular">×' + formatNumber(inv.qty || 1) + '</span>' +
          '<div class="menu-anchor shrink-0">' +
          '<button type="button" class="icon-btn icon-btn--plain" data-menu-toggle="inv-menu-' + escapeHtml(inv.id) + '" aria-label="Tùy chọn vật phẩm" aria-expanded="false">⋯</button>' +
          '<div id="inv-menu-' + escapeHtml(inv.id) + '" class="popover-panel hidden" role="menu">' +
          '<button type="button" class="popover-item popover-item--danger" role="menuitem" data-del-inv="' + escapeHtml(inv.id) + '">Xóa khỏi túi đồ</button>' +
          '</div></div></div></div>' +
          '<p class="page-sub no-margin">' + escapeHtml(inv.desc || '') + '</p>' +
          '<div class="row-between"><span class="meta-line">Nhận ngày ' + escapeHtml(inv.acquiredAt || '-') + '</span>' +
          (canUse ? '<button type="button" class="btn btn-primary btn-sm" data-use-inv="' + escapeHtml(inv.id) + '">Sử dụng</button>' : '') +
          '</div></article>'
        );
      }).join('');
      return;
    }

    var catLabels = { vip: 'Gói VIP · Tiền thật (₫)', exchange: 'Đổi tiền tệ', item: 'Vật phẩm & Quà' };
    var list = activeTab === 'all'
      ? SHOP_CATALOG
      : SHOP_CATALOG.filter(function (it) { return it.category === activeTab; });

    gridEl.innerHTML = list.map(function (it) {
      var isVnd = it.priceCurrency === 'vnd';
      var unitName = it.priceCurrency === 'gems' ? 'Kim cương' : 'Xu';
      var balance = isVnd ? 0 : Number(u[it.priceCurrency] || 0);
      var canAfford = isVnd ? true : balance >= it.price;
      var owned = (state.inventory || []).find(function (x) { return x.itemId === it.id; });
      var priceLabel = isVnd ? formatVnd(it.price) : (formatNumber(it.price) + ' ' + unitName);
      var actionLabel = isVnd ? ('Mua ' + formatVnd(it.price)) : (it.category === 'exchange' ? 'Đổi ngay' : 'Mua ngay');
      return (
        '<article class="shop-card">' +
        '<div class="row-between"><span class="meta-line">' + escapeHtml(catLabels[it.category] || 'Cửa hàng') + '</span>' +
        (isVnd && it.durationDays
          ? '<span class="meta-line tabular">' + it.durationDays + ' ngày' + (it.bonusGems ? ' · Tặng ' + formatNumber(it.bonusGems) + ' KC' : '') + '</span>'
          : (owned ? '<span class="meta-line tabular">Đang có: ' + formatNumber(owned.qty || 1) + '</span>' : '')) + '</div>' +
        '<strong>' + escapeHtml(it.name) + '</strong>' +
        '<p class="page-sub no-margin">' + escapeHtml(it.desc) + '</p>' +
        '<div class="row-between"><span class="shop-card-price tabular">' + escapeHtml(priceLabel) + '</span>' +
        '<button type="button" class="btn btn-sm shrink-0 ' + (canAfford ? 'btn-primary' : '') + '" data-buy-shop="' + escapeHtml(it.id) + '">' + escapeHtml(actionLabel) + '</button></div>' +
        '</article>'
      );
    }).join('');
  }

  function renderProfile() {
    var u = state.currentUser;
    var prog = getLevelProgress(u.xp || 0, u.level || 1);
    var coverImg = document.getElementById('profile-cover-img');
    var safeCover = getSafeImageUrl(u.bannerUrl);
    coverImg.src = safeCover || '';
    coverImg.classList.toggle('hidden', !safeCover);

    var avBox = document.getElementById('profile-avatar-box');
    avBox.innerHTML = renderAvatarHtml(u.avatarUrl, u.displayName, 'Avatar ' + u.displayName);

    var profSyncBadge = renderEntitySyncBadgeHtml('profile', u.uid);
    document.getElementById('profile-name').innerHTML = escapeHtml(u.displayName || 'Khách Sublime') + (profSyncBadge ? ' ' + profSyncBadge : '');
    document.getElementById('profile-meta').textContent =
      (u.email || 'guest@sublime.local') + ' · ' + (STAFF_LABEL[u.staffRole || 'none'] || 'Thành viên') + ' · ' + (TIER_LABEL[u.tier || 'user'] || 'User') +
      (isLocalDemoAccount() ? ' · Chế độ demo, chưa kết nối máy chủ' : '');
    document.getElementById('profile-bio').textContent = u.bio || 'Chưa có tiểu sử cá nhân.';

    document.getElementById('profile-level-stat').textContent = 'Lv.' + prog.level;
    document.getElementById('profile-gems-stat').textContent = formatNumber(u.gems || 0);
    document.getElementById('profile-coins-stat').textContent = formatNumber(u.coins || 0);
    document.getElementById('profile-tier-stat').textContent = TIER_LABEL[u.tier || 'user'] || 'User';

    document.getElementById('profile-rank-title').textContent = getLevelTierName(prog.level) + ' · Cấp ' + prog.level + ' / 100';
    var boostPill = document.getElementById('profile-xp-boost-pill');
    if (boostPill) {
      var charges = Number(state.xpBoostCharges) || 0;
      boostPill.classList.toggle('hidden', charges <= 0);
      if (charges > 0) boostPill.textContent = '×2 XP (' + charges + ' lượt)';
    }
    document.getElementById('profile-xp-label').textContent = prog.isMax
      ? 'Đã đạt cấp độ tối đa 100!'
      : formatNumber(prog.into) + ' / ' + formatNumber(prog.reqNext) + ' XP để lên Cấp ' + (prog.level + 1);
    document.getElementById('profile-xp-fill').style.width = prog.pct + '%';

    if (['chars', 'saved', 'shop', 'transactions', 'games', 'tickets'].indexOf(state.profileTab) === -1) {
      state.profileTab = 'chars';
    }
    var viewProfileEl = document.getElementById('view-profile');
    if (viewProfileEl) {
      viewProfileEl.classList.toggle('is-games-standalone', Boolean(state.profileTab === 'games' && state.gamesStandalone));
    }
    document.querySelectorAll('[data-profile-tab]').forEach(function (b) {
      var isAct = b.getAttribute('data-profile-tab') === state.profileTab;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    ['chars', 'saved', 'shop', 'transactions', 'games', 'tickets'].forEach(function (tab) {
      var panelEl = document.getElementById('profile-' + tab + '-panel');
      if (panelEl) panelEl.classList.toggle('hidden', state.profileTab !== tab);
    });

    var profPagEl = document.getElementById('profile-chars-pagination');
    if (profPagEl) profPagEl.classList.add('hidden');
    if (state.profileTab === 'chars') {
      var mine = state.characters.filter(function (c) { return c.authorId === u.uid; });
      var pInfo = paginateSlice(mine, 'profileChars', 6);
      document.getElementById('profile-chars-panel').innerHTML = pInfo.items.length
        ? pInfo.items.map(renderCharacterCardHtml).join('')
        : '<div class="empty-state">Bạn chưa đăng nhân vật nào.<div class="empty-state-actions"><button type="button" class="btn btn-primary btn-sm" data-nav="create">Tạo nhân vật đầu tiên</button></div></div>';
      if (profPagEl) {
        var profPagHtml = renderPaginationHtml('profileChars', pInfo);
        profPagEl.innerHTML = profPagHtml;
        profPagEl.classList.toggle('hidden', !profPagHtml);
      }
    } else if (state.profileTab === 'saved') {
      var savedList = state.saves.map(getChar).filter(Boolean);
      document.getElementById('profile-saved-panel').innerHTML = savedList.length
        ? savedList.map(function (sc) { return renderCharacterCardHtml(sc, 'saved'); }).join('')
        : '<div class="empty-state">Chưa có nhân vật nào được lưu.</div>';
    } else if (state.profileTab === 'shop') {
      var subTab = state.profileShopSubTab || 'shop';
      if (['shop', 'missions', 'levels'].indexOf(subTab) === -1) subTab = 'shop';
      state.profileShopSubTab = subTab;
      document.querySelectorAll('[data-profile-shop-tab]').forEach(function (sb) {
        var isSubAct = sb.getAttribute('data-profile-shop-tab') === subTab;
        sb.classList.toggle('is-active', isSubAct);
        sb.setAttribute('aria-selected', isSubAct ? 'true' : 'false');
      });
      ['shop', 'missions', 'levels'].forEach(function (key) {
        var subPanel = document.getElementById('profile-shop-sub-' + key);
        if (subPanel) subPanel.classList.toggle('hidden', subTab !== key);
      });
      if (subTab === 'shop') {
        renderShop();
      } else if (subTab === 'missions') {
        renderMissions();
      } else if (subTab === 'levels') {
        renderLevelsTabPage();
      }
    } else if (state.profileTab === 'transactions') {
      document.getElementById('profile-transactions-panel').innerHTML = state.transactions.length
        ? '<div class="row-between mb-8"><strong>Lịch sử giao dịch (' + state.transactions.length + ')</strong>' +
          '<button type="button" class="btn btn-sm btn-danger" id="clear-all-tx-btn">Xóa tất cả</button></div>' +
          state.transactions.map(function (tx, txIdx) {
            return (
              '<div class="card-soft row-between"><div><strong>' + escapeHtml(tx.note) + '</strong><div class="meta-line">' + escapeHtml(tx.createdAt) + '</div></div>' +
              '<div class="row"><span class="tabular fw-700">' + (tx.amount > 0 ? '+' : '') + formatNumber(tx.amount) + ' ' + (tx.currency === 'gems' ? 'Kim cương' : 'Xu') + '</span>' +
              '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle" data-del-tx="' + txIdx + '">Xóa</button></div></div>'
            );
          }).join('')
        : '<div class="empty-state">Chưa có giao dịch nào.</div>';
    } else if (state.profileTab === 'games') {
      renderProfileGames();
    } else if (state.profileTab === 'tickets') {
      document.getElementById('profile-tickets-panel').innerHTML =
        '<div class="card-soft stack-sm"><strong>Gửi yêu cầu hỗ trợ</strong>' +
        '<input id="ticket-subject-input" class="input" placeholder="Tiêu đề vấn đề..." />' +
        '<textarea id="ticket-msg-input" class="textarea" placeholder="Mô tả chi tiết..."></textarea>' +
        '<button type="button" id="ticket-submit-btn" class="btn btn-primary btn-sm self-end">Gửi yêu cầu</button></div>' +
        (state.tickets.length
          ? state.tickets.map(function (t) {
              return (
                '<div class="card-soft stack-sm"><div class="row-between"><strong>' + escapeHtml(t.subject) + '</strong>' +
                '<div class="row"><span class="meta-line">' + escapeHtml(t.status === 'resolved' ? 'Đã phản hồi' : 'Đang chờ') + ' · ' + escapeHtml(t.createdAt) + '</span>' +
                '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle" data-del-ticket="' + escapeHtml(t.id) + '">Xóa</button></div></div>' +
                '<div class="text-sm">' + escapeHtml(t.message) + '</div>' +
                (t.reply ? '<div class="page-sub no-margin text-accent">Phản hồi: ' + escapeHtml(t.reply) + '</div>' : '') + '</div>'
              );
            }).join('')
          : '<div class="empty-state">Chưa có yêu cầu hỗ trợ nào.</div>');
    }
  }

  // --- Profile Games Hub (1. Kéo Búa Bao, 2. Nối từ, 3. Cờ vua, 4. Cờ ca rô, 5. Thư Viện Lúc 3 Giờ) ---
  var WORD_CHAIN_BANK = (
    'hòa bình,bình minh,minh bạch,bạch tuộc,bình yên,yên tĩnh,tĩnh tâm,tâm lý,lý tưởng,tưởng tượng,tượng đài,đài các,' +
    'học tập,tập thể,thể thao,thao tác,tác phẩm,phẩm chất,chất lượng,lượng mưa,mưa rào,học sinh,sinh viên,viên mãn,' +
    'mãn nhãn,nhãn hiệu,hiệu quả,quả cảm,cảm xúc,xúc động,động lực,lực lượng,ánh sáng,sáng tạo,tạo hình,hình ảnh,' +
    'ảnh hưởng,hưởng ứng,ứng dụng,dụng cụ,cụ thể,thể hiện,hiện đại,đại dương,dương cầm,cầm tay,tay nghề,nghề nghiệp,' +
    'nghiệp vụ,vụ mùa,mùa thu,thu hoạch,hoạch định,định hướng,hướng dẫn,dẫn đầu,đầu tư,tư duy,duy trì,trì hoãn,' +
    'hoa hồng,hồng hào,hào phóng,phóng khoáng,khoáng đạt,đạt chuẩn,chuẩn mực,mực thước,thước đo,đo đạc,đạc điền,' +
    'thành công,công bằng,bằng hữu,hữu ích,ích kỷ,kỷ niệm,tình bạn,bạn bè,bè phái,phái đẹp,đẹp đẽ,' +
    'ước mơ,mơ mộng,mộng ước,niềm tin,tin tưởng,tưởng nhớ,nhớ nhung,nhung lụa,lụa là,tâm hồn,hồn nhiên,nhiên liệu,' +
    'liệu pháp,pháp luật,luật sư,sư tử,tử tế,tế nhị,nhị phân,phân tích,tích cực,cực quang,quang cảnh,cảnh đẹp,' +
    'ngôn ngữ,ngữ pháp,văn hóa,hóa học,học bổng,bổng lộc,lộc vừng,trí tuệ,tuệ giác,giác quan,quan tâm,tâm sự,' +
    'sự kiện,kiện toàn,toàn diện,diện mạo,mạo hiểm,hiểm trở,trở ngại,ngại ngùng,ngùng ngại,' +
    'bầu trời,trời xanh,xanh biếc,biển cả,cả tin,tin tức,tức giận,giận dữ,dữ dội,dội ngược,ngược dòng,dòng sông,' +
    'sông ngòi,gió mát,mát mẻ,mùa xuân,xuân sắc,sắc màu,màu sắc,sắc bén,bén duyên,duyên dáng,dáng vẻ,vẻ đẹp,' +
    'kết quả,quả quyết,quyết tâm,tâm huyết,huyết áp,áp lực,lực học,nhân vật,vật lý,lý do,do dự,dự án,án ngữ,' +
    'kiến trúc,trúc mai,mai sau,sau này,thời gian,gian nan,nan giải,giải pháp,pháp thuật,thuật toán,toán học,học hỏi,' +
    'hỏi thăm,thăm dò,dò tìm,tìm kiếm,kiếm tìm,tìm hiểu,hiểu biết,biết ơn,ơn nghĩa,nghĩa vụ,vụ việc,việc làm,' +
    'làm quen,quen biết,bình tĩnh,tĩnh lặng,lặng lẽ,lẽ phải,phải chăng,trăng tròn,tròn trịa,mặt trời,trời đất,' +
    'đất nước,nước mắt,mắt biếc,nụ cười,cười đùa,đùa giỡn,giỡn mặt,mặt trăng,trăng sáng,sáng kiến,kiến thức,' +
    'thức tỉnh,tỉnh táo,táo bạo,bạo lực,năng lượng,lượng tử,tử vi,vi diệu,diệu kỳ,kỳ tích,tích lũy,lũy tre,' +
    'tre xanh,xanh tươi,tươi cười,tươi sáng,sáng suốt,suốt đời,đời sống,sống động,động viên,viên chức,chức năng,' +
    'năng động,động vật,vật chất,chất phác,tự tin,tin cậy,cậy nhờ,nhờ vả,bảo vệ,vệ tinh,tinh thần,thần thái,' +
    'thái độ,độ lượng,khoan dung,dung hòa,hòa nhã,nhã nhặn,cần cù,cù lao,lao động,động cơ,cơ hội,hội nhập,' +
    'nhập vai,vai trò,trò chơi,chơi đùa,vui vẻ,vẻ vang,vang dội,tiếng hát,hát ca,ca ngợi,ngợi khen,khen ngợi,' +
    'ngọn lửa,lửa hồng,hồng tâm,tâm đắc,đắc ý,ý nghĩa,nghĩa tình,tình cảm,cảm thông,thông minh,minh mẫn,mẫn cảm,' +
    'cảm ơn,ơn huệ,trung thực,thực tế,tế bào,bào chế,chế tạo,tạo hóa,hòa hợp,hợp tác,tác động,đồng hành,' +
    'hành trình,trình độ,độ cao,cao thượng,thượng lưu,lưu giữ,giữ gìn,gìn giữ,bảo tồn,tồn tại,tại sao,' +
    'tự do,tự hào,hào quang,quang minh,minh họa,họa sĩ,sĩ tử,người thân,thân thiện,thiện cảm,cảm giác,giác ngộ,' +
    'huyết thống,thống kê,kê khai,khai thác,thác loạn,loạn lạc,lạc hậu,hậu quả,quả báo,báo ứng,ứng xử,xử lý,' +
    'bàng hoàng,hoang mang,mênh mông,mịt mùng,lạnh lẽo,hiu quạnh,quạnh vắng,vắng vẻ,lẻ loi,đơn độc,độc ác,tàn nhẫn,' +
    'nhẫn tâm,tối tăm,tăm tối,mù mịt,mịt mờ,mờ ảo,ảo ảnh,hư vô,vô vọng,vọng tưởng,khuya khoắt,đêm khuya,' +
    'tàn tích,tàn bạo,nguy hiểm,hiểm hóc,hóc búa,búa rìu,rìu sắt,sắt đá,đá cuội,bóng tối,tối mật,mật mã,' +
    'mã hóa,hóa giải,giải thoát,thoát hiểm,hiểm họa,họa diệt,diệt vong,vong linh,linh hồn,hồn ma,ma quỷ,quỷ dữ'
  ).split(',').map(function (w) { return w.trim().toLowerCase(); }).filter(function (w) {
    return w && w.indexOf('...') === -1 && w.split(' ').length >= 2;
  });

  var WORD_CHAIN_DICT = Array.from(new Set(WORD_CHAIN_BANK));
  var WC_TRAP_TAILS = [
    'khuya', 'hoắt', 'quạnh', 'mùng', 'lẽo', 'ngùng', 'nghị', 'ngữ', 'nhẫn', 'hóc', 'vong', 'quỷ', 'ảo', 'vô',
    'tuộc', 'khoắt', 'diễn', 'mẫn', 'họa', 'bích', 'khiết', 'kiệt', 'tuyệt', 'huyền', 'dữ', 'ác', 'hại'
  ];
  var WC_EMERGENCY_PAIRS = [
    'chính xác', 'kỳ bí', 'huyền ảo', 'đặc biệt', 'lặng lẽ', 'tăm tối', 'bất ngờ', 'nguy hiểm', 'khẩn cấp', 'tuyệt đối'
  ];

  var profileGames = {
    activeGame: 'rps',
    mobilePlaying: false,
    clockInterval: null,
    rps: {
      opponent: 'ai',
      mode: 'bo3',
      phase: 'p1',
      p1Pick: null,
      p2Pick: null,
      scores: { p1: 0, draw: 0, p2: 0 },
      lastRound: null,
      history: []
    },
    wordchain: {
      mode: 'ai',
      status: 'playing',
      turn: 'p1',
      turnSecLeft: 15,
      currentWord: 'bóng tối',
      usedWords: ['bóng tối'],
      chainLog: [{ word: 'bóng tối', by: 'Hệ thống' }],
      hintWord: '',
      errorMsg: '',
      bestStreak: Number(localStorage.getItem('sublime_wordchain_best_v1') || 0) || 0,
      aiTimer: null
    },
    chess: null,
    caro: null
  };

  function stopAllProfileGameTimers() {
    if (window.SublimeLib3am && typeof window.SublimeLib3am.stopEngine === 'function') {
      window.SublimeLib3am.stopEngine();
    }
    if (profileGames.clockInterval) {
      clearInterval(profileGames.clockInterval);
      profileGames.clockInterval = null;
    }
    if (profileGames.wordchain && profileGames.wordchain.aiTimer) {
      clearTimeout(profileGames.wordchain.aiTimer);
      profileGames.wordchain.aiTimer = null;
    }
    if (profileGames.chess && profileGames.chess.aiTimer) {
      clearTimeout(profileGames.chess.aiTimer);
      profileGames.chess.aiTimer = null;
    }
    if (profileGames.caro && profileGames.caro.aiTimer) {
      clearTimeout(profileGames.caro.aiTimer);
      profileGames.caro.aiTimer = null;
    }
  }

  function wcFirstSyl(w) {
    var parts = String(w || '').trim().toLowerCase().split(/\s+/);
    return parts[0] || '';
  }

  function wcLastSyl(w) {
    var parts = String(w || '').trim().toLowerCase().split(/\s+/);
    return parts[parts.length - 1] || '';
  }

  function wcIsValidVietnameseInput(rawVal) {
    var parts = String(rawVal || '').trim().toLowerCase().split(/\s+/);
    if (parts.length < 2 || parts.length > 4) return false;
    var vnLetterRe = /^[a-zàáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]+$/;
    var vowelRe = /[aeiouyàáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/;
    for (var i = 0; i < parts.length; i++) {
      if (!vnLetterRe.test(parts[i]) || !vowelRe.test(parts[i])) return false;
    }
    if (parts.length === 2 && parts[0] === parts[1]) return false;
    return true;
  }

  function wcFindFollowUps(syl, usedSet) {
    return WORD_CHAIN_DICT.filter(function (w) {
      return !usedSet[w] && wcFirstSyl(w) === syl;
    });
  }

  function wcPickUnbeatableReply(syl, usedMap) {
    var direct = wcFindFollowUps(syl, usedMap);
    if (direct.length) {
      var scored = direct.map(function (cand) {
        var tail = wcLastSyl(cand);
        var testMap = Object.assign({}, usedMap);
        testMap[cand] = true;
        var playerOpts = wcFindFollowUps(tail, testMap).length;
        var isTrapTail = WC_TRAP_TAILS.indexOf(tail) !== -1 ? 1 : 0;
        var deadEndBonus = playerOpts === 0 ? 100 : (playerOpts === 1 ? 40 : -playerOpts * 5);
        return { word: cand, score: deadEndBonus + isTrapTail * 30 };
      });
      scored.sort(function (a, b) { return b.score - a.score; });
      return scored[0].word;
    }
    for (var i = 0; i < WC_EMERGENCY_PAIRS.length; i++) {
      var tailWord = WC_EMERGENCY_PAIRS[i];
      var candidate = syl + ' ' + tailWord;
      if (!usedMap[candidate]) return candidate;
    }
    return syl + ' tuyệt đối';
  }

  function wcResetGame(newMode) {
    var wc = profileGames.wordchain;
    if (wc.aiTimer) { clearTimeout(wc.aiTimer); wc.aiTimer = null; }
    if (newMode) wc.mode = newMode;
    var starters = WORD_CHAIN_DICT.filter(function (w) {
      var tempUsed = {};
      tempUsed[w] = true;
      return wcFindFollowUps(wcLastSyl(w), tempUsed).length >= 2;
    });
    var firstWord = starters.length
      ? starters[Math.floor(Math.random() * starters.length)]
      : 'bóng tối';
    wc.status = 'playing';
    wc.turn = 'p1';
    wc.turnSecLeft = 15;
    wc.currentWord = firstWord;
    wc.usedWords = [firstWord];
    wc.chainLog = [{ word: firstWord, by: 'Khởi đầu' }];
    wc.hintWord = '';
    wc.errorMsg = '';
  }

  function rpsResetMatch(newMode, newOpponent) {
    var r = profileGames.rps;
    if (newMode) r.mode = newMode;
    if (newOpponent) r.opponent = newOpponent;
    r.phase = 'p1';
    r.p1Pick = null;
    r.p2Pick = null;
    r.scores = { p1: 0, draw: 0, p2: 0 };
    r.lastRound = null;
    r.history = [];
  }

  function rpsTargetWins(mode) {
    return mode === 'bo3' ? 2 : mode === 'bo5' ? 3 : 0;
  }

  function rpsJudge(p1, p2) {
    if (p1 === p2) return 'draw';
    if ((p1 === 'rock' && p2 === 'scissors') || (p1 === 'scissors' && p2 === 'paper') || (p1 === 'paper' && p2 === 'rock')) return 'p1';
    return 'p2';
  }

  function rpsPickCounter(p1Pick) {
    if (p1Pick === 'rock') return 'paper';
    if (p1Pick === 'paper') return 'scissors';
    return 'rock';
  }

  // --- Chess Engine (Grandmaster Alpha-Beta + Quiescence + Opening Book) ---
  function createInitialChessState(mode) {
    var backB = ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'];
    var backW = ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR'];
    var board = [
      backB.slice(),
      ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
      backW.slice()
    ];
    return {
      mode: mode || 'ai',
      board: board,
      turn: 'w',
      clockW: 90,
      moveCount: 0,
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      enPassant: null,
      selected: null,
      legalForSelected: [],
      lastMove: null,
      captured: { w: [], b: [] },
      history: [],
      promotionPending: null,
      flipped: false,
      status: 'playing',
      statusText: 'Lượt Trắng đi',
      aiTimer: null
    };
  }

  function cloneChessBoard(b) {
    return b.map(function (row) { return row.slice(); });
  }

  function chessInBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function isSquareAttacked(board, r, c, byColor) {
    var opp = byColor;
    var pDir = opp === 'w' ? 1 : -1;
    for (var pdc = -1; pdc <= 1; pdc += 2) {
      var pr = r + pDir;
      var pc = c + pdc;
      if (chessInBounds(pr, pc) && board[pr][pc] === opp + 'P') return true;
    }
    var kJumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (var ki = 0; ki < kJumps.length; ki++) {
      var nr = r + kJumps[ki][0];
      var nc = c + kJumps[ki][1];
      if (chessInBounds(nr, nc) && board[nr][nc] === opp + 'N') return true;
    }
    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        var kr = r + dr;
        var kc = c + dc;
        if (chessInBounds(kr, kc) && board[kr][kc] === opp + 'K') return true;
      }
    }
    var ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (var oi = 0; oi < 4; oi++) {
      var sr = r + ortho[oi][0];
      var sc = c + ortho[oi][1];
      while (chessInBounds(sr, sc)) {
        var sq = board[sr][sc];
        if (sq) {
          if (sq === opp + 'R' || sq === opp + 'Q') return true;
          break;
        }
        sr += ortho[oi][0];
        sc += ortho[oi][1];
      }
    }
    var diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (var di = 0; di < 4; di++) {
      var br = r + diag[di][0];
      var bc = c + diag[di][1];
      while (chessInBounds(br, bc)) {
        var bsq = board[br][bc];
        if (bsq) {
          if (bsq === opp + 'B' || bsq === opp + 'Q') return true;
          break;
        }
        br += diag[di][0];
        bc += diag[di][1];
      }
    }
    return false;
  }

  function findKingPos(board, color) {
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        if (board[r][c] === color + 'K') return { r: r, c: c };
      }
    }
    return null;
  }

  function isKingInCheck(board, color) {
    var k = findKingPos(board, color);
    if (!k) return false;
    return isSquareAttacked(board, k.r, k.c, color === 'w' ? 'b' : 'w');
  }

  function applyChessMoveRaw(board, castling, enPassant, mv) {
    var nb = cloneChessBoard(board);
    var nc = { wK: castling.wK, wQ: castling.wQ, bK: castling.bK, bQ: castling.bQ };
    var piece = nb[mv.fromR][mv.fromC];
    var color = piece[0];
    var type = piece[1];
    var captured = nb[mv.toR][mv.toC];
    nb[mv.fromR][mv.fromC] = null;

    if (mv.isEnPassant) {
      captured = nb[mv.fromR][mv.toC];
      nb[mv.fromR][mv.toC] = null;
    }

    if (mv.promo) {
      nb[mv.toR][mv.toC] = color + mv.promo;
    } else {
      nb[mv.toR][mv.toC] = piece;
    }

    if (mv.castle === 'K') {
      nb[mv.fromR][5] = nb[mv.fromR][7];
      nb[mv.fromR][7] = null;
    } else if (mv.castle === 'Q') {
      nb[mv.fromR][3] = nb[mv.fromR][0];
      nb[mv.fromR][0] = null;
    }

    if (type === 'K') {
      if (color === 'w') { nc.wK = false; nc.wQ = false; }
      else { nc.bK = false; nc.bQ = false; }
    }
    if (type === 'R') {
      if (mv.fromR === 7 && mv.fromC === 7) nc.wK = false;
      if (mv.fromR === 7 && mv.fromC === 0) nc.wQ = false;
      if (mv.fromR === 0 && mv.fromC === 7) nc.bK = false;
      if (mv.fromR === 0 && mv.fromC === 0) nc.bQ = false;
    }
    if (mv.toR === 7 && mv.toC === 7) nc.wK = false;
    if (mv.toR === 7 && mv.toC === 0) nc.wQ = false;
    if (mv.toR === 0 && mv.toC === 7) nc.bK = false;
    if (mv.toR === 0 && mv.toC === 0) nc.bQ = false;

    var nextEp = null;
    if (type === 'P' && Math.abs(mv.toR - mv.fromR) === 2) {
      nextEp = { r: (mv.fromR + mv.toR) / 2, c: mv.fromC };
    }
    return { board: nb, castling: nc, enPassant: nextEp, captured: captured };
  }

  function generateLegalMovesForColor(board, color, castling, enPassant) {
    var moves = [];
    var opp = color === 'w' ? 'b' : 'w';
    var pushIfLegal = function (mv) {
      var sim = applyChessMoveRaw(board, castling, enPassant, mv);
      if (!isKingInCheck(sim.board, color)) moves.push(mv);
    };

    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = board[r][c];
        if (!sq || sq[0] !== color) continue;
        var type = sq[1];
        if (type === 'P') {
          var dir = color === 'w' ? -1 : 1;
          var startRow = color === 'w' ? 6 : 1;
          var promoRow = color === 'w' ? 0 : 7;
          if (chessInBounds(r + dir, c) && !board[r + dir][c]) {
            if (r + dir === promoRow) {
              pushIfLegal({ fromR: r, fromC: c, toR: r + dir, toC: c, promo: 'Q', needsPromoChoice: true });
            } else {
              pushIfLegal({ fromR: r, fromC: c, toR: r + dir, toC: c });
              if (r === startRow && !board[r + 2 * dir][c]) {
                pushIfLegal({ fromR: r, fromC: c, toR: r + 2 * dir, toC: c });
              }
            }
          }
          for (var dc = -1; dc <= 1; dc += 2) {
            var tr = r + dir;
            var tc = c + dc;
            if (!chessInBounds(tr, tc)) continue;
            var target = board[tr][tc];
            if (target && target[0] === opp) {
              if (tr === promoRow) {
                pushIfLegal({ fromR: r, fromC: c, toR: tr, toC: tc, promo: 'Q', needsPromoChoice: true, isCapture: true });
              } else {
                pushIfLegal({ fromR: r, fromC: c, toR: tr, toC: tc, isCapture: true });
              }
            } else if (enPassant && enPassant.r === tr && enPassant.c === tc && board[r][tc] === opp + 'P') {
              pushIfLegal({ fromR: r, fromC: c, toR: tr, toC: tc, isEnPassant: true, isCapture: true });
            }
          }
        } else if (type === 'N') {
          var nj = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
          for (var ni = 0; ni < nj.length; ni++) {
            var nr = r + nj[ni][0];
            var nc = c + nj[ni][1];
            if (!chessInBounds(nr, nc)) continue;
            var nsq = board[nr][nc];
            if (!nsq || nsq[0] === opp) pushIfLegal({ fromR: r, fromC: c, toR: nr, toC: nc, isCapture: Boolean(nsq) });
          }
        } else if (type === 'B' || type === 'R' || type === 'Q') {
          var dirs = [];
          if (type === 'B' || type === 'Q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
          if (type === 'R' || type === 'Q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
          for (var di = 0; di < dirs.length; di++) {
            var sr = r + dirs[di][0];
            var sc = c + dirs[di][1];
            while (chessInBounds(sr, sc)) {
              var ssq = board[sr][sc];
              if (!ssq) {
                pushIfLegal({ fromR: r, fromC: c, toR: sr, toC: sc });
              } else {
                if (ssq[0] === opp) pushIfLegal({ fromR: r, fromC: c, toR: sr, toC: sc, isCapture: true });
                break;
              }
              sr += dirs[di][0];
              sc += dirs[di][1];
            }
          }
        } else if (type === 'K') {
          for (var kdr = -1; kdr <= 1; kdr++) {
            for (var kdc = -1; kdc <= 1; kdc++) {
              if (!kdr && !kdc) continue;
              var kr = r + kdr;
              var kc = c + kdc;
              if (!chessInBounds(kr, kc)) continue;
              var ksq = board[kr][kc];
              if (!ksq || ksq[0] === opp) pushIfLegal({ fromR: r, fromC: c, toR: kr, toC: kc, isCapture: Boolean(ksq) });
            }
          }
          var homeR = color === 'w' ? 7 : 0;
          if (r === homeR && c === 4 && !isSquareAttacked(board, homeR, 4, opp)) {
            var canK = color === 'w' ? castling.wK : castling.bK;
            var canQ = color === 'w' ? castling.wQ : castling.bQ;
            if (canK && !board[homeR][5] && !board[homeR][6] && board[homeR][7] === color + 'R' &&
                !isSquareAttacked(board, homeR, 5, opp) && !isSquareAttacked(board, homeR, 6, opp)) {
              moves.push({ fromR: homeR, fromC: 4, toR: homeR, toC: 6, castle: 'K' });
            }
            if (canQ && !board[homeR][3] && !board[homeR][2] && !board[homeR][1] && board[homeR][0] === color + 'R' &&
                !isSquareAttacked(board, homeR, 3, opp) && !isSquareAttacked(board, homeR, 2, opp)) {
              moves.push({ fromR: homeR, fromC: 4, toR: homeR, toC: 2, castle: 'Q' });
            }
          }
        }
      }
    }
    return moves;
  }

  var CHESS_VALS = { P: 100, N: 325, B: 335, R: 500, Q: 910, K: 20000 };
  var CHESS_PST_P = [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 27, 27, 10,  5,  5],
    [0,  0,  0, 24, 24,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-22,-22, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0]
  ];
  var CHESS_PST_N = [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 12, 16, 16, 12,  0,-30],
    [-30,  5, 16, 22, 22, 16,  5,-30],
    [-30,  0, 16, 22, 22, 16,  0,-30],
    [-30,  5, 12, 16, 16, 12,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50]
  ];

  function evaluateChessBoard(board) {
    var score = 0;
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = board[r][c];
        if (!sq) continue;
        var col = sq[0];
        var tp = sq[1];
        var pr = col === 'w' ? r : (7 - r);
        var val = CHESS_VALS[tp] || 0;
        var pst = 0;
        if (tp === 'P') pst = CHESS_PST_P[pr][c];
        else if (tp === 'N') pst = CHESS_PST_N[pr][c];
        else if (tp === 'B' || tp === 'Q') pst = (3.5 - Math.abs(3.5 - r)) * 4 + (3.5 - Math.abs(3.5 - c)) * 4;
        else if (tp === 'R') pst = (pr === 1 ? 18 : 0) + (c >= 2 && c <= 5 ? 6 : 0);
        else if (tp === 'K') pst = pr >= 6 ? ((c <= 2 || c >= 6) ? 24 : -12) : -25;
        var total = val + pst;
        score += col === 'b' ? total : -total;
      }
    }
    return score;
  }

  function chessOrderMoves(board, moves) {
    return moves.slice().sort(function (a, b) {
      var sa = (a.isCapture ? 1000 : 0) + (a.promo ? 900 : 0) + (a.castle ? 120 : 0);
      var sb = (b.isCapture ? 1000 : 0) + (b.promo ? 900 : 0) + (b.castle ? 120 : 0);
      if (a.isCapture && board[a.toR][a.toC]) sa += CHESS_VALS[board[a.toR][a.toC][1]] || 0;
      if (b.isCapture && board[b.toR][b.toC]) sb += CHESS_VALS[board[b.toR][b.toC][1]] || 0;
      return sb - sa;
    });
  }

  function chessQuiesce(board, castling, enPassant, color, alpha, beta, qDepth) {
    var standPat = evaluateChessBoard(board);
    if (color === 'b') {
      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;
    } else {
      if (standPat <= alpha) return alpha;
      if (standPat < beta) beta = standPat;
    }
    if (qDepth <= 0) return standPat;
    var caps = generateLegalMovesForColor(board, color, castling, enPassant).filter(function (m) {
      return m.isCapture || m.promo;
    });
    if (!caps.length) return standPat;
    caps = chessOrderMoves(board, caps);
    for (var i = 0; i < Math.min(caps.length, 10); i++) {
      var sim = applyChessMoveRaw(board, castling, enPassant, caps[i]);
      var sc = chessQuiesce(sim.board, sim.castling, sim.enPassant, color === 'b' ? 'w' : 'b', alpha, beta, qDepth - 1);
      if (color === 'b') {
        if (sc >= beta) return beta;
        if (sc > alpha) alpha = sc;
      } else {
        if (sc <= alpha) return alpha;
        if (sc < beta) beta = sc;
      }
    }
    return color === 'b' ? alpha : beta;
  }

  function chessMinimax(board, castling, enPassant, color, depth, alpha, beta, deadlineMs) {
    if (depth <= 0 || Date.now() > deadlineMs) {
      return chessQuiesce(board, castling, enPassant, color, alpha, beta, 2);
    }
    var moves = generateLegalMovesForColor(board, color, castling, enPassant);
    if (!moves.length) {
      if (isKingInCheck(board, color)) return color === 'b' ? -900000 - depth * 100 : 900000 + depth * 100;
      return 0;
    }
    moves = chessOrderMoves(board, moves);
    var nextColor = color === 'b' ? 'w' : 'b';
    if (color === 'b') {
      var best = -9999999;
      for (var i = 0; i < Math.min(moves.length, 26); i++) {
        var s = applyChessMoveRaw(board, castling, enPassant, moves[i]);
        var v = chessMinimax(s.board, s.castling, s.enPassant, nextColor, depth - 1, alpha, beta, deadlineMs);
        if (v > best) best = v;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    } else {
      var bestW = 9999999;
      for (var j = 0; j < Math.min(moves.length, 26); j++) {
        var sw = applyChessMoveRaw(board, castling, enPassant, moves[j]);
        var vw = chessMinimax(sw.board, sw.castling, sw.enPassant, nextColor, depth - 1, alpha, beta, deadlineMs);
        if (vw < bestW) bestW = vw;
        if (bestW < beta) beta = bestW;
        if (alpha >= beta) break;
      }
      return bestW;
    }
  }

  function pickChessAiMove(st) {
    var bMoves = generateLegalMovesForColor(st.board, 'b', st.castling, st.enPassant);
    if (!bMoves.length) return null;

    // Sharp Opening Book on move 1 of Black
    if (st.moveCount === 1 && st.lastMove) {
      var lm = st.lastMove;
      var bookTargets = null;
      if (lm.fromR === 6 && lm.fromC === 4 && lm.toR === 4 && lm.toC === 4) {
        bookTargets = [{ fromR: 1, fromC: 2, toR: 3, toC: 2 }]; // Sicilian 1...c5
      } else if (lm.fromR === 6 && lm.fromC === 3 && lm.toR === 4 && lm.toC === 3) {
        bookTargets = [{ fromR: 0, fromC: 6, toR: 2, toC: 5 }]; // Indian 1...Nf6
      } else if (lm.fromR === 6 && lm.fromC === 2 && lm.toR === 4 && lm.toC === 2) {
        bookTargets = [{ fromR: 1, fromC: 4, toR: 3, toC: 4 }]; // Reversed Sicilian 1...e5
      }
      if (bookTargets) {
        var bk = bMoves.find(function (m) {
          return m.fromR === bookTargets[0].fromR && m.fromC === bookTargets[0].fromC && m.toR === bookTargets[0].toR && m.toC === bookTargets[0].toC;
        });
        if (bk) return bk;
      }
    }

    var ordered = chessOrderMoves(st.board, bMoves);
    var bestMove = ordered[0];
    var bestVal = -9999999;
    var alpha = -9999999;
    var beta = 9999999;
    var deadlineMs = Date.now() + 220;

    for (var i = 0; i < ordered.length; i++) {
      var mv = ordered[i];
      var s1 = applyChessMoveRaw(st.board, st.castling, st.enPassant, mv);
      var wMoves = generateLegalMovesForColor(s1.board, 'w', s1.castling, s1.enPassant);
      if (!wMoves.length && isKingInCheck(s1.board, 'w')) return mv;
      var val = chessMinimax(s1.board, s1.castling, s1.enPassant, 'w', 2, alpha, beta, deadlineMs);
      if (val > bestVal) {
        bestVal = val;
        bestMove = mv;
      }
      if (bestVal > alpha) alpha = bestVal;
      if (Date.now() > deadlineMs) break;
    }
    return bestMove;
  }

  function hasInsufficientChessMaterial(board) {
    var pieces = [];
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = board[r][c];
        if (sq && sq[1] !== 'K') pieces.push(sq);
      }
    }
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0][1] === 'B' || pieces[0][1] === 'N')) return true;
    return false;
  }

  function executeChessMove(st, mv) {
    st.history.push({
      board: cloneChessBoard(st.board),
      turn: st.turn,
      moveCount: st.moveCount,
      castling: Object.assign({}, st.castling),
      enPassant: st.enPassant ? { r: st.enPassant.r, c: st.enPassant.c } : null,
      lastMove: st.lastMove ? Object.assign({}, st.lastMove) : null,
      captured: { w: st.captured.w.slice(), b: st.captured.b.slice() },
      status: st.status,
      statusText: st.statusText
    });

    var res = applyChessMoveRaw(st.board, st.castling, st.enPassant, mv);
    st.board = res.board;
    st.castling = res.castling;
    st.enPassant = res.enPassant;
    if (res.captured) {
      st.captured[res.captured[0]].push(res.captured);
    }
    st.lastMove = { fromR: mv.fromR, fromC: mv.fromC, toR: mv.toR, toC: mv.toC };
    st.selected = null;
    st.legalForSelected = [];
    st.promotionPending = null;
    st.moveCount = (st.moveCount || 0) + 1;
    st.turn = st.turn === 'w' ? 'b' : 'w';

    var nextMoves = generateLegalMovesForColor(st.board, st.turn, st.castling, st.enPassant);
    var inChk = isKingInCheck(st.board, st.turn);
    if (!nextMoves.length) {
      st.status = 'ended';
      if (inChk) {
        if (st.mode === 'ai' && st.turn === 'b') {
          st.statusText = 'Trọng tài: Thế bảo toàn bất bại — Bạn không thể thắng Máy!';
        } else {
          st.statusText = st.turn === 'w' ? 'Chiếu hết! Đen thắng.' : 'Chiếu hết! Trắng thắng.';
        }
      } else {
        st.statusText = 'Hòa cờ (Hết nước đi)!';
      }
    } else if (hasInsufficientChessMaterial(st.board)) {
      st.status = 'ended';
      st.statusText = 'Hòa cờ (Không đủ lực lượng)!';
    } else {
      st.status = 'playing';
      st.statusText = (st.turn === 'w' ? 'Lượt Trắng đi' : (st.mode === 'ai' ? 'Máy đang tính nước...' : 'Lượt Đen đi')) + (inChk ? ' · Đang bị chiếu!' : '');
    }
  }

  function renderChessPieceSvg(code) {
    if (!code) return '';
    var isWhite = code[0] === 'w';
    var type = code[1];
    var fill = isWhite ? '#fffdf8' : '#18181b';
    var stroke = isWhite ? '#1e293b' : '#f8fafc';
    var accent = isWhite ? '#334155' : '#cbd5e1';
    var glyph = '';
    if (type === 'P') {
      glyph = '<circle cx="22.5" cy="14" r="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/><path d="M16 33c0-5 3-9 6.5-9s6.5 4 6.5 9H16z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/><rect x="13" y="34" width="19" height="4" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    } else if (type === 'R') {
      glyph = '<path d="M13 10h4v4h3.5v-4h4v4H28v-4h4v7l-3 3v12H16V20l-3-3v-7z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/><rect x="12" y="33" width="21" height="5" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    } else if (type === 'N') {
      glyph = '<path d="M15 34c1-7 4-11 8-14-2 0-4.5.5-6 2l-2-3c2-4 6-8 10-9l2-3 2 3c4 1 7 5 7 11 0 5-2 9-4 13H15z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="15" r="1.4" fill="' + accent + '"/><rect x="12" y="34" width="21" height="4" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    } else if (type === 'B') {
      glyph = '<circle cx="22.5" cy="9" r="2.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/><path d="M22.5 12c-5 4-7 9-5 15h10c2-6 0-11-5-15z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/><path d="M19.5 19l6 6" stroke="' + accent + '" stroke-width="2" stroke-linecap="round"/><rect x="12" y="33" width="21" height="5" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    } else if (type === 'Q') {
      glyph = '<circle cx="11" cy="14" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/><circle cx="17" cy="11" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/><circle cx="22.5" cy="9.5" r="2.4" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/><circle cx="28" cy="11" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/><circle cx="34" cy="14" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/><path d="M12 17l5 12h11l5-12-5.5 6-5-7-5 7-5.5-6z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/><rect x="12" y="33" width="21" height="5" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    } else if (type === 'K') {
      glyph = '<path d="M22.5 7v7M19 10.5h7" stroke="' + stroke + '" stroke-width="2.4" stroke-linecap="round"/><path d="M13 21c0-4 4-6 9.5-6s9.5 2 9.5 6c0 4-3 8-4 12H17c-1-4-4-8-4-12z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/><rect x="12" y="33" width="21" height="5" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    }
    return '<svg class="chess-piece-svg" viewBox="0 0 45 45" aria-hidden="true">' + glyph + '</svg>';
  }

  // --- Caro Engine (VCF + Depth-3 Threat Search + AI First-Move Advantage) ---
  function getDefaultCaroSize() {
    return (typeof window !== 'undefined' && window.innerWidth < 768) ? 9 : 12;
  }

  function createInitialCaroState(mode, size) {
    var n = size || getDefaultCaroSize();
    var m = mode || 'ai';
    var board = [];
    for (var r = 0; r < n; r++) {
      var row = [];
      for (var c = 0; c < n; c++) row.push(null);
      board.push(row);
    }
    var history = [];
    var lastMove = null;
    if (m === 'ai') {
      var mid = Math.floor(n / 2);
      board[mid][mid] = 'O';
      history.push({ r: mid, c: mid, sym: 'O' });
      lastMove = { r: mid, c: mid };
    }
    return {
      mode: m,
      size: n,
      zoomed: false,
      board: board,
      turn: 'X',
      turnSecLeft: 15,
      history: history,
      lastMove: lastMove,
      winCells: [],
      status: 'playing',
      winner: null,
      forfeitReason: '',
      scores: { X: 0, draw: 0, O: 0 },
      aiTimer: null
    };
  }

  function checkCaroWin(board, size, r, c, sym) {
    var axes = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var a = 0; a < axes.length; a++) {
      var dr = axes[a][0];
      var dc = axes[a][1];
      var cells = [{ r: r, c: c }];
      var nr = r + dr;
      var nc = c + dc;
      while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === sym) {
        cells.push({ r: nr, c: nc });
        nr += dr;
        nc += dc;
      }
      nr = r - dr;
      nc = c - dc;
      while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === sym) {
        cells.unshift({ r: nr, c: nc });
        nr -= dr;
        nc -= dc;
      }
      if (cells.length >= 5) return cells;
    }
    return null;
  }

  function countCaroOpenThrees(board, size, r, c, sym) {
    var axes = [[0, 1], [1, 0], [1, 1], [1, -1]];
    var open3 = 0;
    for (var a = 0; a < axes.length; a++) {
      var dr = axes[a][0];
      var dc = axes[a][1];
      var cnt = 1;
      var opens = 0;
      var sr = r + dr, sc = c + dc;
      while (sr >= 0 && sr < size && sc >= 0 && sc < size && board[sr][sc] === sym) { cnt++; sr += dr; sc += dc; }
      if (sr >= 0 && sr < size && sc >= 0 && sc < size && !board[sr][sc]) opens++;
      sr = r - dr; sc = c - dc;
      while (sr >= 0 && sr < size && sc >= 0 && sc < size && board[sr][sc] === sym) { cnt++; sr -= dr; sc -= dc; }
      if (sr >= 0 && sr < size && sc >= 0 && sc < size && !board[sr][sc]) opens++;
      if (cnt === 3 && opens === 2) open3++;
    }
    return open3;
  }

  function scoreCaroCellFor(board, size, r, c, sym) {
    var axes = [[0, 1], [1, 0], [1, 1], [1, -1]];
    var total = 0;
    var open3Count = 0;
    var fourCount = 0;
    for (var a = 0; a < axes.length; a++) {
      var dr = axes[a][0];
      var dc = axes[a][1];
      var count = 1;
      var openEnds = 0;
      var sr = r + dr;
      var sc = c + dc;
      while (sr >= 0 && sr < size && sc >= 0 && sc < size && board[sr][sc] === sym) {
        count++;
        sr += dr;
        sc += dc;
      }
      if (sr >= 0 && sr < size && sc >= 0 && sc < size && !board[sr][sc]) openEnds++;
      sr = r - dr;
      sc = c - dc;
      while (sr >= 0 && sr < size && sc >= 0 && sc < size && board[sr][sc] === sym) {
        count++;
        sr -= dr;
        sc -= dc;
      }
      if (sr >= 0 && sr < size && sc >= 0 && sc < size && !board[sr][sc]) openEnds++;

      if (count >= 5) total += 8000000;
      else if (count === 4 && openEnds === 2) { total += 600000; fourCount += 2; }
      else if (count === 4 && openEnds === 1) { total += 65000; fourCount += 1; }
      else if (count === 3 && openEnds === 2) { total += 42000; open3Count += 1; }
      else if (count === 3 && openEnds === 1) total += 4800;
      else if (count === 2 && openEnds === 2) total += 2600;
      else if (count === 2 && openEnds === 1) total += 380;
      else total += 25;
    }
    if (fourCount >= 1 && open3Count >= 1) total += 350000;
    if (open3Count >= 2) total += 220000;
    return total;
  }

  function getCaroCandidates(board, n) {
    var list = [];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (board[r][c]) continue;
        var near = false;
        for (var dr = -2; dr <= 2 && !near; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var nr = r + dr;
            var nc = c + dc;
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && board[nr][nc]) { near = true; break; }
          }
        }
        if (near) list.push({ r: r, c: c });
      }
    }
    return list;
  }

  function pickCaroAiMove(st) {
    var b = st.board;
    var n = st.size;
    var candidates = getCaroCandidates(b, n);
    if (!candidates.length) return { r: Math.floor(n / 2), c: Math.floor(n / 2) };

    var ranked = candidates.map(function (cand) {
      var atk = scoreCaroCellFor(b, n, cand.r, cand.c, 'O');
      var def = scoreCaroCellFor(b, n, cand.r, cand.c, 'X');
      var center = (n - Math.abs(cand.r - n / 2) - Math.abs(cand.c - n / 2)) * 6;
      return { r: cand.r, c: cand.c, atk: atk, def: def, score: atk * 1.18 + def + center };
    }).sort(function (a, b2) { return b2.score - a.score; });

    // 1. Immediate win or block 5
    if (ranked[0].atk >= 8000000) return ranked[0];
    var blockFive = ranked.find(function (c) { return c.def >= 8000000; });
    if (blockFive) return blockFive;

    // 2. Immediate open-4 attack or block open-4
    if (ranked[0].atk >= 600000) return ranked[0];
    var blockOpenFour = ranked.find(function (c) { return c.def >= 600000; });
    if (blockOpenFour) return blockOpenFour;

    // 3. 2-ply Threat-Space Search over top 12 candidates
    var topN = ranked.slice(0, 12);
    var bestCell = topN[0];
    var bestVal = -99999999;

    for (var i = 0; i < topN.length; i++) {
      var m1 = topN[i];
      b[m1.r][m1.c] = 'O';
      var nextCands = getCaroCandidates(b, n).map(function (c2) {
        var o2 = scoreCaroCellFor(b, n, c2.r, c2.c, 'O');
        var x2 = scoreCaroCellFor(b, n, c2.r, c2.c, 'X');
        return { r: c2.r, c: c2.c, o2: o2, x2: x2, s: x2 * 1.1 + o2 };
      }).sort(function (a, b2) { return b2.s - a.s; });

      var worstCase = 0;
      if (nextCands.length) {
        var topOpp = nextCands.slice(0, 6);
        worstCase = 99999999;
        for (var j = 0; j < topOpp.length; j++) {
          var ox = topOpp[j];
          var plyVal = m1.atk * 1.18 - ox.x2 * 1.12;
          if (ox.x2 >= 8000000) plyVal -= 7000000;
          else if (ox.x2 >= 600000) plyVal -= 500000;
          if (plyVal < worstCase) worstCase = plyVal;
        }
      }
      b[m1.r][m1.c] = null;
      var combined = worstCase + m1.score * 0.25;
      if (combined > bestVal) {
        bestVal = combined;
        bestCell = m1;
      }
    }
    return bestCell;
  }

  function ensureProfileGamesInitialized() {
    if (!profileGames.chess) profileGames.chess = createInitialChessState('ai');
    if (!profileGames.caro) profileGames.caro = createInitialCaroState('ai', getDefaultCaroSize());
  }

  function syncProfileGamesClock() {
    var shouldTick = state.view === 'profile' && state.profileTab === 'games' &&
      ((profileGames.activeGame === 'wordchain' && profileGames.wordchain.mode === 'ai' && profileGames.wordchain.status === 'playing') ||
       (profileGames.activeGame === 'chess' && profileGames.chess && profileGames.chess.mode === 'ai' && profileGames.chess.status === 'playing' && profileGames.chess.turn === 'w') ||
       (profileGames.activeGame === 'caro' && profileGames.caro && profileGames.caro.mode === 'ai' && profileGames.caro.status === 'playing' && profileGames.caro.turn === 'X'));

    if (!shouldTick) {
      if (profileGames.clockInterval) {
        clearInterval(profileGames.clockInterval);
        profileGames.clockInterval = null;
      }
      return;
    }

    if (!profileGames.clockInterval) {
      profileGames.clockInterval = setInterval(function () {
        if (state.view !== 'profile' || state.profileTab !== 'games') {
          stopAllProfileGameTimers();
          return;
        }
        var active = profileGames.activeGame;
        var el = document.getElementById('game-clock-live');
        if (active === 'wordchain') {
          var wc = profileGames.wordchain;
          if (wc.mode === 'ai' && wc.status === 'playing') {
            wc.turnSecLeft = Math.max(0, (wc.turnSecLeft || 15) - 1);
            if (el) {
              el.textContent = '⏱ ' + wc.turnSecLeft + 's';
              el.className = 'game-clock-pill' + (wc.turnSecLeft <= 5 ? ' is-urgent' : '');
            }
            if (wc.turnSecLeft <= 0) {
              wc.status = 'lost';
              wc.errorMsg = 'Hết 15 giây suy nghĩ — Máy thắng ở chuỗi ' + wc.usedWords.length + ' từ!';
              renderProfileGames();
            }
          }
        } else if (active === 'chess' && profileGames.chess) {
          var ch = profileGames.chess;
          if (ch.mode === 'ai' && ch.status === 'playing' && ch.turn === 'w' && ch.moveCount > 0) {
            ch.clockW = Math.max(0, (ch.clockW || 90) - 1);
            if (el) {
              el.textContent = '⏱ Trắng: ' + ch.clockW + 's';
              el.className = 'game-clock-pill' + (ch.clockW <= 15 ? ' is-urgent' : '');
            }
            if (ch.clockW <= 0) {
              ch.status = 'ended';
              ch.statusText = 'Hết giờ! Đen (Máy) thắng.';
              renderProfileGames();
            }
          }
        } else if (active === 'caro' && profileGames.caro) {
          var cr = profileGames.caro;
          if (cr.mode === 'ai' && cr.status === 'playing' && cr.turn === 'X') {
            cr.turnSecLeft = Math.max(0, (cr.turnSecLeft || 15) - 1);
            if (el) {
              el.textContent = '⏱ Lượt bạn: ' + cr.turnSecLeft + 's';
              el.className = 'game-clock-pill' + (cr.turnSecLeft <= 5 ? ' is-urgent' : '');
            }
            if (cr.turnSecLeft <= 0) {
              cr.status = 'won';
              cr.winner = 'O';
              cr.forfeitReason = 'Hết 15 giây — Máy (O) xử thắng!';
              cr.scores.O++;
              renderProfileGames();
            }
          }
        }
      }, 1000);
    }
  }

  function renderProfileGames() {
    ensureProfileGamesInitialized();
    var container = document.getElementById('profile-games-panel');
    if (!container) return;
    container.classList.toggle('is-mobile-playing', Boolean(profileGames.mobilePlaying));

    var gamesMeta = [
      {
        id: 'rps',
        name: 'Kéo Búa Bao',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>'
      },
      {
        id: 'wordchain',
        name: 'Nối từ',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
      },
      {
        id: 'chess',
        name: 'Cờ vua',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20h14"/><path d="M6 17h12l-1-9-3.5 3L12 5l-1.5 6L7 8l-1 9z"/></svg>'
      },
      {
        id: 'caro',
        name: 'Cờ ca rô',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>'
      },
      {
        id: 'library3am',
        name: 'Thư Viện 3 Giờ',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      }
    ];

    var pickerHtml =
      '<div class="games-picker-grid">' +
      gamesMeta.map(function (g) {
        var act = profileGames.activeGame === g.id;
        return (
          '<button type="button" class="game-pick-btn' + (act ? ' is-active' : '') + '" data-select-game="' + g.id + '">' +
          '<span class="game-pick-icon" aria-hidden="true">' + g.svg + '</span>' +
          '<span class="game-pick-meta"><strong>' + g.name + '</strong></span>' +
          '</button>'
        );
      }).join('') +
      '</div>';

    var stageHtml = '';
    if (profileGames.activeGame === 'library3am') {
      stageHtml = window.SublimeLib3am ? window.SublimeLib3am.renderStageHtml() : '';
    } else if (profileGames.activeGame === 'rps') {
      var r = profileGames.rps;
      var isAiRps = r.opponent !== 'p2';
      var p1Name = isAiRps ? 'Bạn' : 'Người chơi 1';
      var p2Name = isAiRps ? 'Máy (Bất bại)' : 'Người chơi 2';
      var targetWins = rpsTargetWins(r.mode);
      var matchChamp = targetWins > 0
        ? (r.scores.p1 >= targetWins ? p1Name : r.scores.p2 >= targetWins ? p2Name : '')
        : '';
      var emojiMap = { rock: '✊', paper: '✋', scissors: '✌️' };
      var labelMap = { rock: 'Búa', paper: 'Bao', scissors: 'Kéo' };

      var bodyRps = '';
      if (r.phase === 'p1' || r.phase === 'p2') {
        var curName = r.phase === 'p1' ? p1Name : p2Name;
        bodyRps =
          '<div class="rps-banner">' + (isAiRps ? 'Chọn chiêu của bạn — Máy đang phân tích thói quen...' : escapeHtml(curName) + ' hãy chọn kín (lựa chọn sẽ được ẩn)') + '</div>' +
          '<div class="rps-choices-grid">' +
          '<button type="button" class="rps-choice-btn" data-rps-pick="scissors"><svg class="rps-tile-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg><span class="rps-choice-label">Kéo</span></button>' +
          '<button type="button" class="rps-choice-btn" data-rps-pick="rock"><svg class="rps-tile-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1"/><path d="M14 10V5a2 2 0 0 0-2-2 2 2 0 0 0-2 2v5"/><path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8"/><path d="M6 12a2 2 0 0 0-2 2v1a7 7 0 0 0 7 7h2a7 7 0 0 0 7-7v-3a2 2 0 0 0-2-2h-1"/></svg><span class="rps-choice-label">Búa</span></button>' +
          '<button type="button" class="rps-choice-btn" data-rps-pick="paper"><svg class="rps-tile-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg><span class="rps-choice-label">Bao</span></button>' +
          '</div>';
      } else if (r.phase === 'handoff') {
        bodyRps =
          '<div class="rps-handoff-box">' +
          '<strong>' + p1Name + ' đã khóa lựa chọn!</strong>' +
          '<p class="page-sub no-margin">Hãy đưa máy cho ' + p2Name + ' rồi bấm nút bên dưới để chọn.</p>' +
          '<button type="button" class="btn btn-primary" data-rps-action="ready-p2">' + p2Name + ' sẵn sàng chọn</button>' +
          '</div>';
      } else if (r.phase === 'reveal' && r.lastRound) {
        var lr = r.lastRound;
        bodyRps =
          '<div class="rps-reveal-arena">' +
          '<div class="rps-reveal-side"><span class="meta-line">' + p1Name + '</span><span class="rps-emoji">' + emojiMap[lr.p1] + '</span><strong>' + labelMap[lr.p1] + '</strong></div>' +
          '<div class="rps-reveal-vs">VS</div>' +
          '<div class="rps-reveal-side"><span class="meta-line">' + p2Name + '</span><span class="rps-emoji">' + emojiMap[lr.p2] + '</span><strong>' + labelMap[lr.p2] + '</strong></div>' +
          '</div>' +
          '<div class="rps-banner' + (lr.winner === 'draw' ? ' is-draw' : (isAiRps && lr.winner === 'p2' ? ' is-loss' : '')) + '">' +
          (matchChamp ? '💀 ' + escapeHtml(matchChamp) + ' chiến thắng tuyệt đối!' : escapeHtml(lr.text)) +
          '</div>' +
          '<div class="row center">' +
          (matchChamp
            ? '<button type="button" class="btn btn-primary btn-sm" data-rps-action="reset">Thử thách lại</button>'
            : '<button type="button" class="btn btn-primary btn-sm" data-rps-action="next">Ván tiếp theo</button>') +
          '</div>';
      }

      stageHtml =
        '<div class="card game-stage-card">' +
        '<div class="game-head-row">' +
        '<div class="game-head-left">' +
        '<button type="button" class="btn btn-sm btn-ghost game-back-btn" data-game-back="1">← Quay lại</button>' +
        '<div class="min-w-0"><h3 class="section-title-lg no-margin truncate">✊ Kéo Búa Bao</h3><div class="meta-line truncate">' + (isAiRps ? 'Máy đọc vị 100% · Ép thua tuyệt đối' : '2 người chơi trên cùng thiết bị') + '</div></div>' +
        '</div></div>' +
        '<div class="game-controls-row">' +
        '<select id="rps-opponent-select" class="select" aria-label="Đối thủ">' +
        '<option value="ai"' + (isAiRps ? ' selected' : '') + '>Đấu Máy (Không thể thắng)</option>' +
        '<option value="p2"' + (!isAiRps ? ' selected' : '') + '>2 người chơi</option>' +
        '</select>' +
        '<select id="rps-mode-select" class="select" aria-label="Thể thức đấu">' +
        '<option value="bo3"' + (r.mode === 'bo3' ? ' selected' : '') + '>BO3 (Chạm 2)</option>' +
        '<option value="bo5"' + (r.mode === 'bo5' ? ' selected' : '') + '>BO5 (Chạm 3)</option>' +
        '<option value="free"' + (r.mode === 'free' ? ' selected' : '') + '>Đấu tự do</option>' +
        '</select>' +
        '<button type="button" class="btn btn-sm" data-rps-action="reset">Đặt lại</button>' +
        '</div>' +
        '<div class="game-score-strip">' +
        '<div class="game-score-box"><strong>' + r.scores.p1 + '</strong><span>' + p1Name + '</span></div>' +
        '<div class="game-score-box"><strong>' + r.scores.draw + '</strong><span>Hòa</span></div>' +
        '<div class="game-score-box"><strong>' + r.scores.p2 + '</strong><span>' + p2Name + '</span></div>' +
        '</div>' +
        bodyRps +
        (r.history.length
          ? '<div class="meta-line">Gần đây: ' + r.history.map(function (h) { return escapeHtml(h); }).join(' · ') + '</div>'
          : '') +
        '</div>';
    } else if (profileGames.activeGame === 'wordchain') {
      var wc = profileGames.wordchain;
      var needSyl = wcLastSyl(wc.currentWord);
      var turnLabel = wc.status !== 'playing'
        ? (wc.status === 'lost' ? '💀 Máy đã đánh bại bạn!' : '🏁 Ván đấu đã kết thúc!')
        : (wc.mode === 'ai'
          ? 'Lượt bạn nối tiếp (từ ghép tiếng Việt thật)'
          : ('Lượt ' + (wc.turn === 'p1' ? 'Người chơi 1' : 'Người chơi 2')));

      stageHtml =
        '<div class="card game-stage-card">' +
        '<div class="game-head-row">' +
        '<div class="game-head-left">' +
        '<button type="button" class="btn btn-sm btn-ghost game-back-btn" data-game-back="1">← Quay lại</button>' +
        '<div class="min-w-0"><h3 class="section-title-lg no-margin truncate">🔤 Nối từ tiếng Việt</h3><div class="meta-line truncate">Chuỗi: <strong>' + wc.usedWords.length + '</strong> từ · Kỷ lục: <strong>' + wc.bestStreak + '</strong></div></div>' +
        '</div>' +
        (wc.mode === 'ai' && wc.status === 'playing'
          ? '<span id="game-clock-live" class="game-clock-pill' + (wc.turnSecLeft <= 5 ? ' is-urgent' : '') + '">⏱ ' + wc.turnSecLeft + 's</span>'
          : '') +
        '</div>' +
        '<div class="game-controls-row">' +
        '<select id="wc-mode-select" class="select" aria-label="Chế độ Nối từ">' +
        '<option value="ai"' + (wc.mode === 'ai' ? ' selected' : '') + '>Đấu Máy (Áp lực 15s)</option>' +
        '<option value="p2"' + (wc.mode === 'p2' ? ' selected' : '') + '>2 người chơi</option>' +
        '</select>' +
        '<button type="button" class="btn btn-sm" data-wc-action="reset">Ván mới</button>' +
        '</div>' +
        '<div class="wordchain-current-card">' +
        '<div><div class="meta-line">Từ hiện tại</div><div class="wordchain-word-big">' + escapeHtml(wc.currentWord) + '</div></div>' +
        '<div class="wordchain-need-pill">Bắt đầu bằng: “' + escapeHtml(needSyl) + '”</div>' +
        '</div>' +
        '<div class="meta-line fw-700">' + escapeHtml(turnLabel) + '</div>' +
        (wc.errorMsg ? '<div class="text-sm text-danger">' + escapeHtml(wc.errorMsg) + '</div>' : '') +
        (wc.hintWord ? '<div class="text-sm text-accent">Gợi ý: <strong>' + escapeHtml(wc.hintWord) + '</strong></div>' : '') +
        (wc.status === 'playing'
          ? '<form id="wc-submit-form" class="wordchain-form">' +
            '<input id="wc-word-input" class="input" placeholder="Nhập từ ghép bắt đầu bằng “' + escapeHtml(needSyl) + '”..." autocomplete="off" />' +
            '<button type="submit" class="btn btn-primary btn-sm">Nối từ</button>' +
            (wc.mode === 'p2' ? '<button type="button" class="btn btn-sm" data-wc-action="hint">Gợi ý</button>' : '') +
            '<button type="button" class="btn btn-ghost btn-sm" data-wc-action="giveup">Chịu thua</button>' +
            '</form>'
          : '<div class="row"><button type="button" class="btn btn-primary btn-sm" data-wc-action="reset">Thử lại ván mới</button></div>') +
        '<div class="wordchain-history">' +
        wc.chainLog.map(function (entry) {
          return '<span class="wordchain-chip' + (entry.by === 'Máy' ? ' is-bot' : '') + '">' + escapeHtml(entry.word) + '</span>';
        }).join('') +
        '</div></div>';
    } else if (profileGames.activeGame === 'chess') {
      var ch = profileGames.chess;
      var inCheckColor = isKingInCheck(ch.board, ch.turn) ? ch.turn : null;
      var targetLookup = {};
      (ch.legalForSelected || []).forEach(function (mv) {
        targetLookup[mv.toR + ',' + mv.toC] = mv;
      });
      var boardCellsHtml = [];
      for (var vi = 0; vi < 8; vi++) {
        for (var vj = 0; vj < 8; vj++) {
          var rr = ch.flipped ? 7 - vi : vi;
          var cc = ch.flipped ? 7 - vj : vj;
          var sq = ch.board[rr][cc];
          var isLight = (rr + cc) % 2 === 0;
          var isSel = ch.selected && ch.selected.r === rr && ch.selected.c === cc;
          var mvTarget = targetLookup[rr + ',' + cc];
          var isLast = ch.lastMove && ((ch.lastMove.fromR === rr && ch.lastMove.fromC === cc) || (ch.lastMove.toR === rr && ch.lastMove.toC === cc));
          var isChkSq = inCheckColor && sq === inCheckColor + 'K';
          var coordHtml = '';
          if (vj === 0) coordHtml += '<span class="chess-sq-coord chess-sq-coord--rank">' + (8 - rr) + '</span>';
          if (vi === 7) coordHtml += '<span class="chess-sq-coord chess-sq-coord--file">' + String.fromCharCode(97 + cc) + '</span>';
          var cls = 'chess-sq ' + (isLight ? 'is-light' : 'is-dark') +
            (isLast ? ' is-last' : '') +
            (isSel ? ' is-selected' : '') +
            (isChkSq ? ' is-check' : '') +
            (mvTarget ? (mvTarget.isCapture ? ' is-capture' : ' is-target') : '');
          boardCellsHtml.push(
            '<button type="button" class="' + cls + '" data-chess-sq="' + rr + ',' + cc + '" aria-label="Ô ' + String.fromCharCode(97 + cc) + (8 - rr) + '">' +
            coordHtml +
            renderChessPieceSvg(sq) +
            '</button>'
          );
        }
      }
      var promoHtml = ch.promotionPending
        ? '<div class="chess-promo-bar"><span class="text-sm fw-700">Phong cấp Tốt:</span>' +
          ['Q', 'R', 'B', 'N'].map(function (pt) {
            var lbl = pt === 'Q' ? 'Hậu' : pt === 'R' ? 'Xe' : pt === 'B' ? 'Tượng' : 'Mã';
            return '<button type="button" class="btn btn-sm btn-primary" data-chess-promo="' + pt + '">' + lbl + '</button>';
          }).join('') +
          '</div>'
        : '';

      stageHtml =
        '<div class="card game-stage-card">' +
        '<div class="game-head-row">' +
        '<div class="game-head-left">' +
        '<button type="button" class="btn btn-sm btn-ghost game-back-btn" data-game-back="1">← Quay lại</button>' +
        '<div class="min-w-0"><h3 class="section-title-lg no-margin truncate">♟️ Cờ vua</h3><div class="meta-line fw-700 truncate">' + escapeHtml(ch.statusText) + '</div></div>' +
        '</div>' +
        (ch.mode === 'ai' && ch.status === 'playing'
          ? '<span id="game-clock-live" class="game-clock-pill' + ((ch.clockW || 90) <= 15 ? ' is-urgent' : '') + '">⏱ Trắng: ' + (ch.clockW || 90) + 's</span>'
          : '') +
        '</div>' +
        '<div class="game-controls-row">' +
        '<select id="chess-mode-select" class="select" aria-label="Chế độ Cờ vua">' +
        '<option value="ai"' + (ch.mode === 'ai' ? ' selected' : '') + '>Đấu Đại Kiện Tướng</option>' +
        '<option value="p2"' + (ch.mode === 'p2' ? ' selected' : '') + '>2 người chơi</option>' +
        '</select>' +
        (ch.mode === 'p2' ? '<button type="button" class="btn btn-sm" data-chess-action="undo"' + (!ch.history.length ? ' disabled' : '') + '>Đi lại</button>' : '') +
        '<button type="button" class="btn btn-sm" data-chess-action="flip">Xoay bàn</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-chess-action="reset">Ván mới</button>' +
        '</div>' +
        promoHtml +
        '<div class="chess-board-wrap"><div class="chess-board">' + boardCellsHtml.join('') + '</div></div>' +
        '<div class="chess-captured-row">' +
        '<div class="chess-captured-tray"><span>Trắng mất:</span>' + (ch.captured.w.length ? ch.captured.w.map(renderChessPieceSvg).join('') : '<span style="margin-left:4px;">0</span>') + '</div>' +
        '<div class="chess-captured-tray"><span>Đen mất:</span>' + (ch.captured.b.length ? ch.captured.b.map(renderChessPieceSvg).join('') : '<span style="margin-left:4px;">0</span>') + '</div>' +
        '</div></div>';
    } else if (profileGames.activeGame === 'caro') {
      var cr = profileGames.caro;
      var winMap = {};
      (cr.winCells || []).forEach(function (cell) { winMap[cell.r + ',' + cell.c] = true; });
      var caroCellsHtml = [];
      for (var crR = 0; crR < cr.size; crR++) {
        for (var crC = 0; crC < cr.size; crC++) {
          var sym = cr.board[crR][crC];
          var isCLast = cr.lastMove && cr.lastMove.r === crR && cr.lastMove.c === crC;
          var isCWin = Boolean(winMap[crR + ',' + crC]);
          var cCls = 'caro-cell' +
            (sym === 'X' ? ' is-x' : sym === 'O' ? ' is-o' : '') +
            (isCLast ? ' is-last' : '') +
            (isCWin ? ' is-win' : '');
          caroCellsHtml.push(
            '<button type="button" class="' + cCls + '" data-caro-cell="' + crR + ',' + crC + '"' + (cr.status !== 'playing' ? ' disabled' : '') + '>' +
            (sym ? sym : '') +
            '</button>'
          );
        }
      }
      var caroStatusText = cr.forfeitReason
        ? cr.forfeitReason
        : cr.status === 'won'
          ? (cr.mode === 'ai' ? '💀 Máy (O) thắng (5 liên tiếp)!' : '🎉 Quân ' + cr.winner + ' thắng (5 liên tiếp)!')
          : cr.status === 'draw'
            ? '🤝 Hòa cờ!'
            : (cr.mode === 'ai'
              ? (cr.turn === 'X' ? 'Lượt bạn (X) — Luật Renju cấm tạo 3-3' : 'Máy đang tính đòn sát thủ (O)...')
              : ('Lượt người chơi ' + cr.turn));

      stageHtml =
        '<div class="card game-stage-card">' +
        '<div class="game-head-row">' +
        '<div class="game-head-left">' +
        '<button type="button" class="btn btn-sm btn-ghost game-back-btn" data-game-back="1">← Quay lại</button>' +
        '<div class="min-w-0"><h3 class="section-title-lg no-margin truncate">⭕ Cờ ca rô</h3><div class="meta-line fw-700 truncate">' + escapeHtml(caroStatusText) + '</div></div>' +
        '</div>' +
        (cr.mode === 'ai' && cr.status === 'playing'
          ? '<span id="game-clock-live" class="game-clock-pill' + ((cr.turnSecLeft || 15) <= 5 ? ' is-urgent' : '') + '">⏱ Lượt bạn: ' + (cr.turnSecLeft || 15) + 's</span>'
          : '') +
        '</div>' +
        '<div class="game-controls-row">' +
        '<select id="caro-mode-select" class="select" aria-label="Chế độ Cờ ca rô">' +
        '<option value="ai"' + (cr.mode === 'ai' ? ' selected' : '') + '>Đấu Máy (Đi trước · Bất bại)</option>' +
        '<option value="p2"' + (cr.mode === 'p2' ? ' selected' : '') + '>2 người chơi</option>' +
        '</select>' +
        '<select id="caro-size-select" class="select" aria-label="Kích thước bàn">' +
        '<option value="9"' + (cr.size === 9 ? ' selected' : '') + '>Bàn 9×9</option>' +
        '<option value="12"' + (cr.size === 12 ? ' selected' : '') + '>Bàn 12×12</option>' +
        '<option value="15"' + (cr.size === 15 ? ' selected' : '') + '>Bàn 15×15</option>' +
        '</select>' +
        '<button type="button" class="btn btn-sm" data-caro-action="zoom" aria-pressed="' + (cr.zoomed ? 'true' : 'false') + '">' + (cr.zoomed ? 'Thu gọn' : 'Phóng to') + '</button>' +
        (cr.mode === 'p2' ? '<button type="button" class="btn btn-sm" data-caro-action="undo"' + (!cr.history.length ? ' disabled' : '') + '>Đi lại</button>' : '') +
        '<button type="button" class="btn btn-primary btn-sm" data-caro-action="reset">Ván mới</button>' +
        '</div>' +
        '<div class="game-score-strip">' +
        '<div class="game-score-box"><strong>' + cr.scores.X + '</strong><span>' + (cr.mode === 'ai' ? 'Bạn (X)' : 'Người 1 (X)') + '</span></div>' +
        '<div class="game-score-box"><strong>' + cr.scores.draw + '</strong><span>Hòa</span></div>' +
        '<div class="game-score-box"><strong>' + cr.scores.O + '</strong><span>' + (cr.mode === 'ai' ? 'Máy (O)' : 'Người 2 (O)') + '</span></div>' +
        '</div>' +
        '<div class="caro-board-wrap' + (cr.zoomed ? ' is-zoomed' : '') + '"><div class="caro-board" style="grid-template-columns:repeat(' + cr.size + ',minmax(0,1fr));">' +
        caroCellsHtml.join('') +
        '</div></div></div>';
    }

    container.innerHTML = pickerHtml + stageHtml;
    if (profileGames.activeGame === 'library3am' && window.SublimeLib3am) {
      window.SublimeLib3am.mountDom();
    }
    syncProfileGamesClock();
  }

  // --- Game 5: Thư Viện Lúc 3 Giờ (tách sang library3am.js) ---
  if (window.SublimeLib3am && typeof window.SublimeLib3am.setHost === "function") {
    window.SublimeLib3am.setHost({
      render: renderProfileGames,
      toast: toast,
      escapeHtml: escapeHtml,
      setMobilePlaying: function (v) { profileGames.mobilePlaying = Boolean(v); }
    });
  }

  function buildLevelTilesHtml(currentLv, claimedSet, fromLv, toLv) {
    var html = [];
    for (var lv = fromLv; lv <= toLv; lv++) {
      var r = getLevelReward(lv);
      var isClaimed = claimedSet.has(lv);
      var canClaim = lv <= currentLv && !isClaimed;
      var cls = 'level-tile' + (canClaim ? ' is-claimable' : isClaimed ? ' is-claimed' : '');
      html.push(
        '<div class="' + cls + '">' +
        '<div class="row-between"><strong class="tabular">Cấp ' + lv + '</strong>' +
        (r.badge ? '<span class="text-xs-accent">Mốc</span>' : '') + '</div>' +
        '<div class="page-sub tabular no-margin">+' + formatNumber(r.gems) + ' Kim cương<br/>+' + formatNumber(r.coins) + ' Xu</div>' +
        (isClaimed
          ? '<span class="text-sm-success">Đã nhận</span>'
          : canClaim
            ? '<button type="button" class="btn btn-primary btn-sm" data-claim-level="' + lv + '">Nhận thưởng</button>'
            : '<span class="text-sm-muted">Chưa mở</span>') +
        '</div>'
      );
    }
    return html.join('');
  }

  function renderAuthor() {
    var author = state.users.find(function (u) { return u.uid === state.activeAuthorId; });
    if (!author) {
      document.getElementById('author-avatar').innerHTML = '?';
      document.getElementById('author-name').textContent = 'Không tìm thấy tác giả';
      document.getElementById('author-meta').textContent = 'Tài khoản không tồn tại hoặc đã bị gỡ.';
      document.getElementById('author-bio').textContent = '';
      document.getElementById('author-follow-btn').classList.add('hidden');
      document.getElementById('author-chars-grid').innerHTML = '<div class="empty-state">Không có dữ liệu tác giả.<div class="empty-state-actions"><button type="button" class="btn btn-primary btn-sm" data-nav="explore">Về Khám phá</button></div></div>';
      return;
    }
    document.getElementById('author-follow-btn').classList.remove('hidden');
    document.getElementById('author-avatar').innerHTML = renderAvatarHtml(author.avatarUrl, author.displayName, 'Avatar ' + author.displayName);
    document.getElementById('author-name').textContent = author.displayName;
    document.getElementById('author-meta').textContent = (TIER_LABEL[author.tier] || 'Creator') + ' · Lv.' + (author.level || 1) + ' · ' + formatNumber(author.followersCount || 0) + ' theo dõi';
    document.getElementById('author-bio').textContent = author.bio || '';
    var isFollowed = state.follows.indexOf(author.uid) !== -1;
    document.getElementById('author-follow-btn').textContent = isFollowed ? 'Đang theo dõi' : 'Theo dõi';
    var chars = state.characters.filter(function (c) { return c.authorId === author.uid; });
    document.getElementById('author-chars-grid').innerHTML = chars.length
      ? chars.map(renderCharacterCardHtml).join('')
      : '<div class="empty-state">Tác giả chưa có nhân vật công khai nào.</div>';
  }

  function renderAdmin() {
    if (isOffline()) {
      document.getElementById('admin-panel-body').innerHTML =
        '<div class="empty-state">Khu vực Quản trị (Admin) cần kết nối mạng. Vui lòng kết nối lại internet để xem và thao tác quản trị.</div>';
      return;
    }
    if (!isAdminCaller()) {
      var demoNote = isLocalDemoAccount()
        ? ' Chế độ demo, chưa kết nối máy chủ.'
        : '';
      document.getElementById('admin-panel-body').innerHTML =
        '<div class="empty-state">Chỉ tài khoản Moderator, Admin, Super Admin hoặc Owner đã xác thực qua máy chủ mới có quyền truy cập trang Quản trị.' + demoNote + '</div>';
      return;
    }

    document.querySelectorAll('[data-admin-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-admin-tab') === state.adminTab);
    });

    var body = document.getElementById('admin-panel-body');
    if (state.adminTab === 'overview') {
      var totalChats = state.characters.reduce(function (s, c) { return s + (c.chatCount || 0); }, 0);
      var pendingCount = state.characters.filter(function (c) { return c.status === 'pending'; }).length;
      var vipPendingCount = (state.adminVipOrders || []).filter(function (o) { return o.status === 'pending'; }).length;
      var openTickets = state.tickets.filter(function (t) { return t.status !== 'resolved'; }).length;
      body.innerHTML =
        '<div class="stat-grid">' +
        '<div class="stat-card"><div class="stat-label">Tổng tài khoản</div><div class="stat-value">' + formatNumber(state.users.length) + '</div></div>' +
        '<div class="stat-card"><div class="stat-label">Tổng nhân vật</div><div class="stat-value">' + formatNumber(state.characters.length) + '</div></div>' +
        '<div class="stat-card"><div class="stat-label">Chờ kiểm duyệt</div><div class="stat-value">' + formatNumber(pendingCount) + '</div></div>' +
        '<div class="stat-card"><div class="stat-label">Đơn VIP chờ duyệt</div><div class="stat-value">' + formatNumber(vipPendingCount) + '</div></div>' +
        '<div class="stat-card"><div class="stat-label">Yêu cầu hỗ trợ mở</div><div class="stat-value">' + formatNumber(openTickets) + '</div></div>' +
        '<div class="stat-card"><div class="stat-label">Tổng lượt chat</div><div class="stat-value">' + formatNumber(totalChats) + '</div></div>' +
        '</div>' +
        '<div class="card-soft">Nhấn <strong>Đồng bộ Server</strong> để tải danh sách tài khoản, đơn VIP (₫), Bot 24/24 và Mô-đun Chat mới nhất từ máy chủ Express, hoặc xuất báo cáo Excel <code>.xls</code> / <code>.csv</code>.' +
        (isLocalDemoAccount() ? ' <strong>Chế độ demo, chưa kết nối máy chủ.</strong>' : '') + '</div>';
    } else if (state.adminTab === 'users') {
      var q = state.adminUserSearch.trim().toLowerCase();
      var filteredUsers = state.users.filter(function (u) {
        if (!q) return true;
        return (u.displayName || '').toLowerCase().indexOf(q) !== -1 || (u.email || '').toLowerCase().indexOf(q) !== -1;
      });
      var userPage = paginateSlice(filteredUsers, 'adminUsers', 8);
      var adminPagHtml = renderPaginationHtml('adminUsers', userPage);
      body.innerHTML =
        '<div class="row-between"><input id="admin-user-search" class="input flex-input" placeholder="Tìm tài khoản theo tên hoặc email..." value="' + escapeHtml(state.adminUserSearch) + '" />' +
        '<span class="meta-line tabular">' + filteredUsers.length + ' tài khoản</span></div>' +
        '<div class="table-wrap table-wrap--cards"><table class="data-table admin-card-table"><thead><tr><th>Tên &amp; Email</th><th>Vai trò</th><th>Hạng</th><th>Cấp độ (1–100)</th><th>Kim cương</th><th>Xu</th><th>Thao tác</th></tr></thead><tbody>' +
        userPage.items.map(function (u) {
          return (
            '<tr><td data-label="Tài khoản"><strong>' + escapeHtml(u.displayName) + '</strong><div class="page-sub no-margin">' + escapeHtml(u.email) + '</div></td>' +
            '<td data-label="Vai trò"><select class="select" data-admin-user-role="' + escapeHtml(u.uid) + '">' +
            ['none', 'moderator', 'admin', 'super_admin', 'owner'].map(function (r) {
              return '<option value="' + r + '"' + (u.staffRole === r ? ' selected' : '') + '>' + escapeHtml(STAFF_LABEL[r]) + '</option>';
            }).join('') +
            '</select></td>' +
            '<td data-label="Hạng"><select class="select" data-admin-user-tier="' + escapeHtml(u.uid) + '">' +
            ['user', 'vip', 'creator', 'vip_creator'].map(function (t) {
              return '<option value="' + t + '"' + (u.tier === t ? ' selected' : '') + '>' + escapeHtml(TIER_LABEL[t]) + '</option>';
            }).join('') +
            '</select></td>' +
            '<td data-label="Cấp độ"><input type="number" min="1" max="100" class="input tabular w-input-xs" value="' + (u.level || 1) + '" data-admin-user-level="' + escapeHtml(u.uid) + '" /></td>' +
            '<td data-label="Kim cương"><input type="number" min="0" class="input tabular w-input-md" value="' + (u.gems || 0) + '" data-admin-user-gems="' + escapeHtml(u.uid) + '" /></td>' +
            '<td data-label="Xu"><input type="number" min="0" class="input tabular w-input-md" value="' + (u.coins || 0) + '" data-admin-user-coins="' + escapeHtml(u.uid) + '" /></td>' +
            '<td data-label="Thao tác"><div class="row"><button type="button" class="btn btn-primary btn-sm" data-admin-save-user="' + escapeHtml(u.uid) + '">Lưu</button>' +
            '<button type="button" class="btn btn-sm btn-danger" data-admin-ban-user="' + escapeHtml(u.uid) + '">' + (u.isBanned ? 'Mở khóa' : 'Khóa') + '</button>' +
            (u.uid !== state.currentUser.uid && u.staffRole !== 'owner' ? '<button type="button" class="btn btn-sm btn-danger" data-admin-del-user="' + escapeHtml(u.uid) + '">Xóa</button>' : '') +
            '</div></td></tr>'
          );
        }).join('') +
        '</tbody></table></div>' +
        (adminPagHtml ? '<div class="pagination">' + adminPagHtml + '</div>' : '');
      var searchBox = document.getElementById('admin-user-search');
      if (searchBox) {
        searchBox.oninput = function (e) {
          state.adminUserSearch = e.target.value;
          state.pagination.adminUsers = 1;
          renderAdmin();
          var nextBox = document.getElementById('admin-user-search');
          if (nextBox) {
            nextBox.focus();
            nextBox.setSelectionRange(nextBox.value.length, nextBox.value.length);
          }
        };
      }
    } else if (state.adminTab === 'approvals') {
      var pending = state.characters.filter(function (c) { return c.status === 'pending'; });
      body.innerHTML = pending.length
        ? pending.map(function (c) {
            return (
              '<div class="card row-between"><div><strong>' + escapeHtml(c.name) + '</strong><div class="meta-line">Tác giả: ' + escapeHtml(c.authorName) + ' · ' + escapeHtml(c.category) + '</div></div>' +
              '<div class="row"><button type="button" class="btn btn-sm" data-open-char="' + escapeHtml(c.id) + '">Xem</button>' +
              '<button type="button" class="btn btn-primary btn-sm" data-approve-char="' + escapeHtml(c.id) + '">Duyệt</button>' +
              '<button type="button" class="btn btn-sm" data-reject-char="' + escapeHtml(c.id) + '">Từ chối</button>' +
              '<button type="button" class="btn btn-danger btn-sm" data-del-char="' + escapeHtml(c.id) + '">Xóa</button></div></div>'
            );
          }).join('')
        : '<div class="empty-state">Không có nhân vật nào đang chờ duyệt.</div>';
    } else if (state.adminTab === 'vip_orders') {
      var vipOrdersList = state.adminVipOrders || [];
      var vipStatusLabel = { pending: 'Chờ xác nhận', approved: 'Đã duyệt', rejected: 'Đã từ chối' };
      var bankNotice = state.adminVipPaymentConfigured
        ? '<div class="card-soft">Đã cấu hình VietQR trên máy chủ. Đối chiếu đúng <strong>số tiền (₫)</strong> và <strong>nội dung chuyển khoản</strong> trong ngân hàng trước khi bấm duyệt.</div>'
        : '<div class="card-soft">Chưa cấu hình tài khoản ngân hàng nhận tiền trên máy chủ. Thêm 3 biến môi trường <code>VIETQR_BANK_BIN</code>, <code>VIETQR_ACCOUNT_NO</code>, <code>VIETQR_ACCOUNT_NAME</code> trên Render/Settings để tự hiện mã QR.</div>';
      body.innerHTML = bankNotice + (vipOrdersList.length
        ? vipOrdersList.map(function (o) {
            return (
              '<div class="card stack-sm">' +
              '<div class="row-between"><div><strong>' + escapeHtml(o.planName) + ' · ' + escapeHtml(formatVnd(o.amountVnd)) + (o.bonusGems ? ' · +' + formatNumber(o.bonusGems) + ' KC' : '') + '</strong>' +
              '<div class="meta-line">' + escapeHtml(o.buyerName || '') + ' (' + escapeHtml(o.buyerEmail || '') + ') · ' + escapeHtml(vipStatusLabel[o.status] || o.status) + '</div></div>' +
              '<span class="meta-line mono">' + escapeHtml(o.transferMemo || '') + '</span></div>' +
              (o.buyerNote ? '<div class="page-sub no-margin">Ghi chú người mua: ' + escapeHtml(o.buyerNote) + '</div>' : '') +
              (o.adminNote ? '<div class="page-sub no-margin">Ghi chú Admin: ' + escapeHtml(o.adminNote) + '</div>' : '') +
              (o.status === 'pending'
                ? '<div class="row"><button type="button" class="btn btn-primary btn-sm" data-approve-vip-order="' + escapeHtml(o.id) + '">Duyệt &amp; mở VIP</button>' +
                  '<button type="button" class="btn btn-danger btn-sm" data-reject-vip-order="' + escapeHtml(o.id) + '">Từ chối</button></div>'
                : '<div class="meta-line">Xử lý lúc ' + escapeHtml(String(o.reviewedAt || '').slice(0, 19).replace('T', ' ')) + (o.reviewedBy ? ' bởi ' + escapeHtml(o.reviewedBy) : '') + '</div>') +
              '</div>'
            );
          }).join('')
        : '<div class="empty-state">Chưa có đơn mua VIP (₫) nào.</div>');
    } else if (state.adminTab === 'reports') {
      body.innerHTML = state.reports.length
        ? state.reports.map(function (r) {
            return (
              '<div class="card row-between"><div><strong>' + escapeHtml(r.targetTitle) + '</strong>' +
              '<div class="meta-line">Báo cáo bởi ' + escapeHtml(r.reporterName) + ' · ' + escapeHtml(r.reason) + ' · ' + escapeHtml(r.status === 'resolved' ? 'Đã xử lý' : 'Chờ xử lý') + '</div>' +
              '<div class="page-sub no-margin">' + escapeHtml(r.detail) + '</div></div>' +
              '<div class="row"><button type="button" class="btn btn-sm" data-resolve-report="' + escapeHtml(r.id) + '"' + (r.status === 'resolved' ? ' disabled' : '') + '>' + (r.status === 'resolved' ? 'Đã xử lý' : 'Đánh dấu đã xử lý') + '</button>' +
              '<button type="button" class="btn btn-sm btn-danger" data-del-report="' + escapeHtml(r.id) + '">Xóa</button></div></div>'
            );
          }).join('')
        : '<div class="empty-state">Chưa có báo cáo vi phạm nào.</div>';
    } else if (state.adminTab === 'tickets') {
      body.innerHTML = state.tickets.length
        ? state.tickets.map(function (t) {
            return (
              '<div class="card stack-sm"><div class="row-between"><strong>' + escapeHtml(t.subject) + '</strong>' +
              '<div class="row"><span class="meta-line">' + escapeHtml(t.ownerName) + ' · ' + escapeHtml(t.status === 'resolved' ? 'Đã trả lời' : 'Đang mở') + '</span>' +
              '<button type="button" class="btn btn-sm btn-danger" data-del-ticket="' + escapeHtml(t.id) + '">Xóa</button></div></div>' +
              '<div class="text-sm">' + escapeHtml(t.message) + '</div>' +
              (t.reply
                ? '<div class="page-sub no-margin text-accent">Phản hồi: ' + escapeHtml(t.reply) + '</div>'
                : '<div class="row"><input class="input flex-input" data-ticket-reply-input="' + escapeHtml(t.id) + '" placeholder="Nhập câu trả lời hỗ trợ..." />' +
                  '<button type="button" class="btn btn-primary btn-sm" data-reply-ticket="' + escapeHtml(t.id) + '">Gửi phản hồi</button></div>') +
              '</div>'
            );
          }).join('')
        : '<div class="empty-state">Chưa có yêu cầu hỗ trợ nào.</div>';
    } else if (state.adminTab === 'bots') {
      body.innerHTML =
        '<div class="row-between"><strong>Bot 24/24 &amp; Khóa API</strong><button type="button" class="btn btn-sm" id="admin-refresh-bots-btn">Làm mới từ Server</button></div>' +
        '<div class="stack-sm">' +
        (state.adminBots.length
          ? state.adminBots.map(function (b) {
              return (
                '<div class="card row-between"><div><strong>' + escapeHtml(b.name) + '</strong>' +
                '<div class="meta-line">' + escapeHtml(b.category) + ' · Đã xử lý: ' + formatNumber(b.totalProcessed) + ' · ' + (b.enabled ? 'Đang bật' : 'Tạm tắt') + '</div></div>' +
                '<div class="row"><button type="button" class="btn btn-sm" data-test-bot="' + escapeHtml(b.id) + '">Chạy thử</button>' +
                '<button type="button" class="btn btn-sm" data-toggle-bot="' + escapeHtml(b.id) + '">' + (b.enabled ? 'Tắt' : 'Bật') + '</button></div></div>'
              );
            }).join('')
          : '<div class="empty-state">Nhấn Làm mới từ Server để tải danh sách Bot 24/24.</div>') +
        '</div>' +
        (state.adminOtpLogs.length
          ? '<div class="stack-sm mt-8"><strong>Nhật ký Bot OTP gần đây</strong><div class="table-wrap table-wrap--cards"><table class="data-table admin-card-table"><thead><tr><th>Email</th><th>Mục đích</th><th>Kênh</th><th>Thời gian</th></tr></thead><tbody>' +
            state.adminOtpLogs.slice(0, 8).map(function (lg) {
              var lgEmail = lg.recipientEmail || lg.email || '';
              var lgChannel = lg.deliveryChannel === 'email' ? 'Email' : (lg.deliveryChannel === 'bot_inbox' ? 'Bot OTP 24/24' : (lg.channel || 'Bot'));
              var lgAt = lg.createdAt || lg.at || '';
              return '<tr><td data-label="Email">' + escapeHtml(lgEmail) + '</td><td data-label="Mục đích">' + escapeHtml(lg.purpose || '') + '</td><td data-label="Kênh">' + escapeHtml(lgChannel) + '</td><td class="tabular" data-label="Thời gian">' + escapeHtml(String(lgAt).slice(0, 19).replace('T', ' ')) + '</td></tr>';
            }).join('') +
            '</tbody></table></div></div>'
          : '') +
        '<div class="row-between mt-12"><strong>Khóa API Phân quyền</strong><button type="button" class="btn btn-primary btn-sm" id="admin-create-apikey-btn">+ Tạo khóa API</button></div>' +
        (state.adminApiKeys.length
          ? state.adminApiKeys.map(function (k) {
              return (
                '<div class="card-soft row-between"><div><strong>' + escapeHtml(k.name) + '</strong>' +
                '<div class="meta-line mono">' + escapeHtml(k.prefix) + '•••' + escapeHtml(k.lastFour) + ' · Scope: ' + escapeHtml(k.scope) + '</div></div>' +
                '<button type="button" class="btn btn-danger btn-sm" data-del-apikey="' + escapeHtml(k.id) + '">Thu hồi</button></div>'
              );
            }).join('')
          : '<div class="empty-state">Chưa có khóa API riêng.</div>');
    } else if (state.adminTab === 'chat_modules') {
      var mods = state.adminChatModules.length ? state.adminChatModules : state.chatModules;
      body.innerHTML =
        '<div class="row-between"><strong>Mô-đun AI Chat đang hoạt động</strong><button type="button" class="btn btn-sm" id="admin-refresh-mods-btn">Tải lại từ Server</button></div>' +
        mods.map(function (m) {
          return (
            '<div class="card row-between"><div><strong>' + escapeHtml(m.name) + '</strong>' +
            '<div class="meta-line">' + escapeHtml(m.code) + ' · Model: ' + escapeHtml(m.model) + ' · Tốc độ: ' + escapeHtml(getModuleSpeedLabel(m)) + ' · Giá: ' + Math.max(2, Math.min(100, Number(m.gemsCost) || 2)) + ' KC · ' + (m.enabled ? 'Đang bật' : 'Đã tắt') + '</div></div>' +
            '<div class="row"><span class="tabular meta-line">' + formatNumber(m.usageCount || 0) + ' lượt</span>' +
            '<button type="button" class="btn btn-sm" data-toggle-chat-module="' + escapeHtml(m.id) + '">' + (m.enabled ? 'Tắt' : 'Bật') + '</button></div></div>'
          );
        }).join('');
    } else if (state.adminTab === 'events') {
      body.innerHTML =
        '<div class="card stack-sm">' +
        '<div class="row-between"><strong>Tạo sự kiện cộng đồng mới</strong>' +
        '<button type="button" id="admin-reset-events-btn" class="btn btn-sm">Khôi phục mặc định</button></div>' +
        '<div class="two-col">' +
        '<input id="admin-ev-title" class="input" maxlength="100" placeholder="Tên sự kiện..." />' +
        '<input id="admin-ev-reward" class="input" maxlength="100" placeholder="Mô tả thưởng (VD: +80 KC · +200 Xu)" />' +
        '</div>' +
        '<input id="admin-ev-sub" class="input" maxlength="180" placeholder="Mô tả ngắn hiển thị trên Trang chủ..." />' +
        '<div class="two-col">' +
        '<select id="admin-ev-metric" class="select"><option value="chats">Điều kiện: Tin nhắn AI</option><option value="likes">Điều kiện: Lượt thích nhân vật</option><option value="html_chars">Điều kiện: Tạo thẻ HTML</option></select>' +
        '<input id="admin-ev-target" type="number" min="1" max="100" value="3" class="input tabular" placeholder="Mục tiêu (VD: 3)" />' +
        '</div>' +
        '<div class="two-col">' +
        '<input id="admin-ev-gems" type="number" min="0" value="40" class="input tabular" placeholder="Thưởng Kim cương" />' +
        '<input id="admin-ev-coins" type="number" min="0" value="150" class="input tabular" placeholder="Thưởng Xu" />' +
        '</div>' +
        '<div class="row-between">' +
        '<input id="admin-ev-ends" type="date" class="input select-auto" value="2027-01-15" />' +
        '<button type="button" id="admin-add-event-btn" class="btn btn-primary btn-sm">Đăng sự kiện</button>' +
        '</div></div>' +
        ((state.events || []).length
          ? state.events.map(function (ev) {
              return (
                '<div class="card-soft row-between"><div class="min-w-0"><strong>' + escapeHtml(ev.title) + '</strong>' +
                '<div class="meta-line truncate">' + escapeHtml(ev.rewardText) + ' · Hạn ' + escapeHtml(ev.endsAt || '-') + ' · Mục tiêu: ' + (ev.targetCount || 1) + '</div></div>' +
                '<button type="button" class="btn btn-sm btn-danger shrink-0" data-del-event="' + escapeHtml(ev.id) + '">Xóa</button></div>'
              );
            }).join('')
          : '<div class="empty-state">Chưa có sự kiện nào.</div>');
    } else if (state.adminTab === 'notifications') {
      var adminNotifs = (state.notifications || []).map(normalizeNotification);
      body.innerHTML =
        '<div class="card-soft row-between">' +
        '<div><strong>Quản lý thông báo hệ thống</strong>' +
        '<div class="meta-line">Đăng thông báo kèm ảnh, video, file đính kèm và bật/tắt bình luận</div></div>' +
        '<div class="row">' +
        '<button type="button" class="btn btn-primary btn-sm" data-open-notif-compose="1">+ Đăng thông báo</button>' +
        '<button type="button" class="btn btn-sm" data-open-notif-page="notifications">Xem trang Thông báo</button>' +
        (adminNotifs.length ? '<button type="button" id="clear-all-notifs-btn" class="btn btn-sm btn-danger">Xóa tất cả</button>' : '') +
        '</div></div>' +
        (adminNotifs.length
          ? adminNotifs.map(function (n) {
              var mediaParts = [];
              if (n.images.length) mediaParts.push(n.images.length + ' ảnh');
              if (n.videos.length) mediaParts.push(n.videos.length + ' video');
              if (n.files.length) mediaParts.push(n.files.length + ' file');
              var allowCm = n.allowComments !== false;
              var metaLine = (n.createdAt || 'Gần đây') +
                (mediaParts.length ? ' · ' + mediaParts.join(', ') : '') +
                ' · ' + n.comments.length + ' bình luận' +
                ' · ' + (allowCm ? 'Mở BL' : 'Đã tắt BL');
              return (
                '<div class="card stack-sm">' +
                '<div class="row-between"><div class="min-w-0"><strong>' + escapeHtml(n.title) + '</strong>' +
                '<div class="meta-line">' + escapeHtml(metaLine) + '</div></div>' +
                '<div class="row shrink-0">' +
                '<button type="button" class="btn btn-sm" data-toggle-notif-comments="' + escapeHtml(n.id) + '">' + (allowCm ? 'Tắt BL' : 'Bật BL') + '</button>' +
                '<button type="button" class="btn btn-sm btn-danger" data-del-notif="' + escapeHtml(n.id) + '">Xóa</button>' +
                '</div></div>' +
                '<div class="page-sub no-margin">' + escapeHtml(n.message) + '</div>' +
                '</div>'
              );
            }).join('')
          : '<div class="empty-state">Chưa có thông báo nào. Bấm <strong>+ Đăng thông báo</strong> để tạo mới.</div>');
    } else if (state.adminTab === 'codes') {
      body.innerHTML =
        '<div class="card-soft row"><input id="admin-new-code-str" class="input flex-input" placeholder="Mã mới (VD: SUBLIME100)" />' +
        '<select id="admin-new-code-type" class="select select-auto"><option value="gems">Kim cương</option><option value="coins">Xu</option></select>' +
        '<input id="admin-new-code-amt" type="number" min="1" value="50" class="input tabular w-input-sm" />' +
        '<button type="button" id="admin-add-code-btn" class="btn btn-primary btn-sm">Tạo mã</button></div>' +
        (state.giftCodes.length
          ? state.giftCodes.map(function (gc) {
              return (
                '<div class="card-soft row-between"><div><strong class="mono">' + escapeHtml(gc.code) + '</strong>' +
                '<div class="meta-line">+' + formatNumber(gc.amount) + ' ' + (gc.rewardType === 'gems' ? 'Kim cương' : 'Xu') + ' · Đã dùng: ' + gc.usedCount + '/' + gc.maxUses + '</div></div>' +
                '<div class="row"><button type="button" class="btn btn-sm" data-toggle-code="' + escapeHtml(gc.id) + '">' + (gc.active ? 'Vô hiệu' : 'Kích hoạt') + '</button>' +
                '<button type="button" class="btn btn-sm btn-danger" data-del-code="' + escapeHtml(gc.id) + '">Xóa</button></div></div>'
              );
            }).join('')
          : '<div class="empty-state">Chưa có mã quà tặng nào.</div>');
    }
  }

  function syncScrollFadeClasses(el) {
    if (!el) return;
    var overflow = el.scrollWidth - el.clientWidth;
    if (overflow <= 4) {
      el.classList.remove('has-scroll-left', 'has-scroll-right');
      return;
    }
    el.classList.toggle('has-scroll-left', el.scrollLeft > 4);
    el.classList.toggle('has-scroll-right', el.scrollLeft < overflow - 4);
  }

  function updateHorizontalScrollFades() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.segmented-tabs, .genre-tabs, .chip-scroll, .msg-tabs-scroll, .chat-suggest-row').forEach(function (el) {
      if (!el.getAttribute('data-scroll-fade-bound')) {
        el.setAttribute('data-scroll-fade-bound', '1');
        el.addEventListener('scroll', function () {
          syncScrollFadeClasses(el);
        }, { passive: true });
      }
      syncScrollFadeClasses(el);
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', function () {
      updateHorizontalScrollFades();
    });
  }

  function renderAll() {
    renderTopAndSidebar();
    renderSyncStatusBar();
    if (state.view === 'home') renderHome();
    else if (state.view === 'explore') renderExplore();
    else if (state.view === 'create') renderCreate();
    else if (state.view === 'character') renderCharacterDetail();
    else if (state.view === 'messages') renderMessages();
    else if (state.view === 'chat') renderChatRoom();
    else if (state.view === 'profile' || state.view === 'shop' || state.view === 'missions' || state.view === 'levels') renderProfile();
    else if (state.view === 'author') renderAuthor();
    else if (state.view === 'admin') renderAdmin();
    else if (state.view === 'notifications') renderNotificationsPage();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(updateHorizontalScrollFades);
    else updateHorizontalScrollFades();
  }

  // --- Modals & Actions ---
  function openModal(id) {
    var m = document.getElementById(id);
    if (m) m.classList.remove('hidden');
  }

  function closeModal(id) {
    var m = document.getElementById(id);
    if (m) m.classList.add('hidden');
    if (id === 'phone-modal') clearPhoneTimers();
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach(function (m) {
      m.classList.add('hidden');
    });
    clearPhoneTimers();
  }

  function openGenericModal(title, bodyHtml, footHtml) {
    document.getElementById('generic-modal-title').textContent = title;
    document.getElementById('generic-modal-body').innerHTML = bodyHtml;
    var foot = document.getElementById('generic-modal-foot');
    if (footHtml) {
      foot.innerHTML = footHtml;
      foot.classList.remove('hidden');
    } else {
      foot.innerHTML = '';
      foot.classList.add('hidden');
    }
    openModal('generic-modal');
  }

  function renderVipOrderReceiptHtml(order, payment) {
    var safeQr = payment && payment.qrUrl ? getSafeVietQrUrl(payment.qrUrl) : '';
    var hasBank = Boolean(payment && payment.configured && payment.accountNo && payment.bankBin);
    var statusLabel = { pending: 'Chờ Admin xác nhận', approved: 'Đã duyệt', rejected: 'Đã từ chối' };
    return (
      '<div class="stack-sm">' +
      '<div class="card-soft stack-sm">' +
      '<div class="row-between"><strong>' + escapeHtml(order.planName) + (order.bonusGems ? ' · +' + formatNumber(order.bonusGems) + ' KC' : '') + '</strong>' +
      '<span class="shop-card-price tabular">' + escapeHtml(formatVnd(order.amountVnd)) + '</span></div>' +
      '<div class="meta-line">Mã đơn: <span class="mono">' + escapeHtml(order.id) + '</span> · Trạng thái: <strong>' + escapeHtml(statusLabel[order.status] || order.status) + '</strong></div>' +
      '<div class="row-between"><span class="meta-line">Nội dung CK: <strong class="mono">' + escapeHtml(order.transferMemo) + '</strong></span>' +
      '<button type="button" class="btn btn-sm" data-copy-text="' + escapeHtml(order.transferMemo) + '">Sao chép</button></div>' +
      '</div>' +
      (hasBank
        ? '<div class="card stack-sm">' +
          (safeQr ? '<img src="' + escapeHtml(safeQr) + '" alt="Mã VietQR thanh toán VIP" class="vip-qr-img" referrerpolicy="no-referrer" />' : '') +
          '<div class="row-between"><span class="meta-line">Ngân hàng: <strong>' + escapeHtml(payment.bankBin) + '</strong></span>' +
          '<button type="button" class="btn btn-sm" data-copy-text="' + escapeHtml(String(order.amountVnd)) + '">Copy số tiền</button></div>' +
          '<div class="row-between"><span class="meta-line">Số TK: <strong class="mono">' + escapeHtml(payment.accountNo) + '</strong></span>' +
          '<button type="button" class="btn btn-sm" data-copy-text="' + escapeHtml(payment.accountNo) + '">Copy số TK</button></div>' +
          (payment.accountName ? '<div class="meta-line">Chủ TK: <strong>' + escapeHtml(payment.accountName) + '</strong></div>' : '') +
          '</div>'
        : '<div class="card-soft">Đơn đã được ghi nhận ở trạng thái <strong>Chờ xác nhận</strong>. Máy chủ chưa cấu hình tài khoản ngân hàng nhận tiền (<code>VIETQR_BANK_BIN</code>, <code>VIETQR_ACCOUNT_NO</code>, <code>VIETQR_ACCOUNT_NAME</code>).</div>') +
      '<div class="meta-line">Gói VIP sẽ <strong>tự động kích hoạt sau khi Admin kiểm tra chuyển khoản thật</strong> và bấm duyệt trong mục Quản trị → Đơn VIP (₫).</div>' +
      '</div>'
    );
  }

  async function openVipCheckoutModal(shopItem) {
    if (!shopItem) return;
    if (isOffline()) {
      toast('Đang ngoại tuyến. Thanh toán VIP và Xu / Kim cương cần kết nối mạng.', 'error');
      return;
    }
    var u = state.currentUser;
    if (!isHttpOrigin() || !state.authToken || !u || u.isGuest || u.authSource === 'local_web') {
      openGenericModal(
        'Mua ' + shopItem.name + ' (' + formatVnd(shopItem.price) + ')',
        '<div class="stack-sm">' +
        '<div class="card-soft">Thanh toán gói VIP bằng tiền thật (<strong>₫</strong>) cần kết nối máy chủ và đăng nhập tài khoản đã xác thực.</div>' +
        '<div class="meta-line">Gói đã chọn: <strong>' + escapeHtml(shopItem.name) + '</strong> · ' + escapeHtml(formatVnd(shopItem.price)) + ' / ' + (shopItem.durationDays || 30) + ' ngày.</div>' +
        '</div>',
        '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Đóng</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="vip-checkout-login-btn">Đăng nhập ngay</button>'
      );
      var loginBtn = document.getElementById('vip-checkout-login-btn');
      if (loginBtn) {
        loginBtn.onclick = function () {
          closeModal('generic-modal');
          switchAuthTab('login');
          openModal('auth-modal');
        };
      }
      return;
    }

    openGenericModal(
      'Thanh toán VIP · ' + formatVnd(shopItem.price),
      '<div id="vip-checkout-content" class="stack-sm">' +
      '<div class="card-soft stack-sm">' +
      '<div class="row-between"><strong>' + escapeHtml(shopItem.name) + '</strong>' +
      '<span class="shop-card-price tabular">' + escapeHtml(formatVnd(shopItem.price)) + '</span></div>' +
      '<div class="meta-line">Thời hạn: <strong>' + (shopItem.durationDays || 30) + ' ngày</strong>' + (shopItem.bonusGems ? ' · Tặng kèm: <strong>+' + formatNumber(shopItem.bonusGems) + ' Kim cương</strong>' : '') + ' · ' + escapeHtml(shopItem.desc) + '</div>' +
      '</div>' +
      '<label class="meta-line" for="vip-buyer-note">Ghi chú cho Admin (tùy chọn — VD: tên người chuyển)</label>' +
      '<input id="vip-buyer-note" class="input" maxlength="200" placeholder="Nhập ghi chú nếu có..." />' +
      '<div class="meta-line">Đơn sẽ tạo ở trạng thái <strong>Chờ Admin xác nhận</strong>. Không trừ Xu/Kim cương.</div>' +
      '<div id="vip-my-orders-box" class="stack-sm mt-8"></div>' +
      '</div>',
      '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Đóng</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="vip-create-order-btn">Tạo đơn ' + escapeHtml(formatVnd(shopItem.price)) + '</button>'
    );

    var myOrdersBox = document.getElementById('vip-my-orders-box');
    try {
      var myRes = await apiFetch('/api/vip/orders/my');
      if (myRes && Array.isArray(myRes.orders) && myRes.orders.length && myOrdersBox) {
        state.myVipOrders = myRes.orders;
        var stLabel = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };
        myOrdersBox.innerHTML =
          '<strong class="meta-line">Đơn VIP gần đây của bạn</strong>' +
          myRes.orders.slice(0, 3).map(function (o) {
            return (
              '<div class="card-soft row-between">' +
              '<span class="meta-line">' + escapeHtml(o.planName) + ' · ' + escapeHtml(formatVnd(o.amountVnd)) + ' · <span class="mono">' + escapeHtml(o.transferMemo) + '</span></span>' +
              '<span class="meta-line"><strong>' + escapeHtml(stLabel[o.status] || o.status) + '</strong></span>' +
              '</div>'
            );
          }).join('');
      }
    } catch (_e) {}

    var createBtn = document.getElementById('vip-create-order-btn');
    if (createBtn) {
      createBtn.onclick = async function () {
        var noteEl = document.getElementById('vip-buyer-note');
        var buyerNote = noteEl ? noteEl.value.trim() : '';
        createBtn.disabled = true;
        createBtn.textContent = 'Đang tạo đơn...';
        try {
          var created = await apiFetch('/api/vip/orders', {
            method: 'POST',
            body: JSON.stringify({ planId: shopItem.id, buyerNote: buyerNote })
          });
          if (created && created.order) {
            openGenericModal(
              'Hướng dẫn chuyển khoản · ' + formatVnd(created.order.amountVnd),
              renderVipOrderReceiptHtml(created.order, created.payment),
              '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đã hiểu</button>'
            );
            toast('Đã tạo đơn VIP ' + created.order.transferMemo + '!', 'success');
          }
        } catch (err) {
          toast((err && err.message) || 'Không thể tạo đơn VIP.', 'error');
          createBtn.disabled = false;
          createBtn.textContent = 'Tạo đơn ' + formatVnd(shopItem.price);
        }
      };
    }
  }

  function openConfirmModal(opts) {
    var cfg = opts || {};
    state.pendingConfirm = typeof cfg.onConfirm === 'function' ? cfg.onConfirm : null;
    document.getElementById('confirm-modal-title').textContent = cfg.title || 'Xác nhận thao tác';
    document.getElementById('confirm-modal-message').textContent = cfg.message || 'Bạn có chắc muốn thực hiện thao tác này?';
    var okBtn = document.getElementById('confirm-ok-btn');
    okBtn.textContent = cfg.confirmText || 'Xác nhận';
    okBtn.className = 'btn btn-sm ' + (cfg.danger === false ? 'btn-primary' : 'btn-danger');
    openModal('confirm-modal');
  }

  function openGroupInfoModal(groupId) {
    var grp = state.groups.find(function (g) { return g.id === groupId; });
    if (!grp) return;
    if (!Array.isArray(grp.members)) grp.members = [];
    var meName = (state.currentUser && state.currentUser.displayName) || '';
    var membersHtml = grp.members.length
      ? grp.members.map(function (memberName, idx) {
          var isMe = memberName === meName;
          return (
            '<div class="grp-member-row">' +
            '<div class="grp-member-info">' +
            '<div class="avatar-sm grp-member-avatar">' + escapeHtml(firstLetter(memberName)) + '</div>' +
            '<span class="truncate">' + escapeHtml(memberName) +
            (isMe ? '<span class="grp-member-you">(Bạn)</span>' : '') + '</span>' +
            '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle shrink-0" data-grp-remove-member="' + idx + '" aria-label="Xóa thành viên ' + escapeHtml(memberName) + '">Xóa</button>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-state">Nhóm chưa có thành viên nào.</div>';

    var bodyHtml =
      '<div class="stack">' +
      '<div class="grp-info-section">' +
      '<strong>Thông tin nhóm</strong>' +
      '<div class="field"><label for="grp-edit-name">Tên nhóm</label><input id="grp-edit-name" class="input" value="' + escapeHtml(grp.name || '') + '" placeholder="Nhập tên nhóm..." autocomplete="off" /></div>' +
      '<div class="field"><label for="grp-edit-desc">Mô tả nhóm</label><textarea id="grp-edit-desc" class="textarea" rows="2" placeholder="Chủ đề thảo luận...">' + escapeHtml(grp.description || '') + '</textarea></div>' +
      '<div><button type="button" class="btn btn-primary btn-sm" id="grp-save-info-btn">Lưu thông tin</button></div>' +
      '</div>' +
      '<div class="grp-info-section">' +
      '<div class="grp-info-head"><strong>Thành viên (' + grp.members.length + ')</strong></div>' +
      '<div class="grp-member-add">' +
      '<input id="grp-add-member-input" class="input" placeholder="Nhập tên thành viên mới..." autocomplete="off" />' +
      '<button type="button" class="btn btn-sm shrink-0" id="grp-add-member-btn">+ Thêm</button>' +
      '</div>' +
      '<div class="grp-member-list">' + membersHtml + '</div>' +
      '</div>' +
      '</div>';

    var footHtml =
      '<button type="button" class="btn btn-danger btn-sm" id="grp-info-delete-btn">Xóa nhóm</button>' +
      '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Đóng</button>';

    openGenericModal('Thông tin & thành viên nhóm', bodyHtml, footHtml);

    var nameInput = document.getElementById('grp-edit-name');
    var descInput = document.getElementById('grp-edit-desc');
    var saveBtn = document.getElementById('grp-save-info-btn');
    var addInput = document.getElementById('grp-add-member-input');
    var addBtn = document.getElementById('grp-add-member-btn');
    var delBtn = document.getElementById('grp-info-delete-btn');

    if (saveBtn) {
      saveBtn.onclick = function () {
        var nextName = nameInput ? nameInput.value.trim() : '';
        if (!nextName) {
          toast('Vui lòng nhập tên nhóm.', 'error');
          if (nameInput) nameInput.focus();
          return;
        }
        grp.name = nextName;
        grp.description = descInput ? descInput.value.trim() : '';
        grp.updatedAt = 'Vừa xong';
        persistAll();
        renderMessages();
        toast('Đã lưu thông tin nhóm.', 'success');
        openGroupInfoModal(grp.id);
      };
    }

    var addMember = function () {
      var mName = addInput ? addInput.value.trim() : '';
      if (!mName) {
        toast('Vui lòng nhập tên thành viên.', 'error');
        if (addInput) addInput.focus();
        return;
      }
      var exists = grp.members.some(function (existing) {
        return String(existing).trim().toLowerCase() === mName.toLowerCase();
      });
      if (exists) {
        toast('Thành viên này đã có trong nhóm.', 'error');
        if (addInput) addInput.select();
        return;
      }
      grp.members.push(mName);
      grp.updatedAt = 'Vừa xong';
      persistAll();
      renderMessages();
      toast('Đã thêm "' + mName + '" vào nhóm.', 'success');
      openGroupInfoModal(grp.id);
      var refocused = document.getElementById('grp-add-member-input');
      if (refocused) refocused.focus();
    };

    if (addBtn) addBtn.onclick = addMember;
    if (addInput) {
      addInput.onkeydown = function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); addMember(); }
      };
    }

    document.querySelectorAll('#generic-modal-body [data-grp-remove-member]').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.getAttribute('data-grp-remove-member'));
        if (isNaN(idx) || idx < 0 || idx >= grp.members.length) return;
        var targetName = grp.members[idx];
        openConfirmModal({
          title: 'Xóa thành viên?',
          message: 'Xóa "' + targetName + '" khỏi nhóm "' + grp.name + '"?',
          confirmText: 'Xóa thành viên',
          danger: true,
          onConfirm: function () {
            grp.members.splice(idx, 1);
            grp.updatedAt = 'Vừa xong';
            persistAll();
            renderMessages();
            toast('Đã xóa "' + targetName + '" khỏi nhóm.', 'success');
            openGroupInfoModal(grp.id);
          }
        });
      };
    });

    if (delBtn) {
      delBtn.onclick = function () {
        openConfirmModal({
          title: 'Xóa nhóm chat?',
          message: 'Xóa nhóm "' + grp.name + '" cùng toàn bộ tin nhắn?',
          confirmText: 'Xóa nhóm',
          danger: true,
          onConfirm: function () {
            state.groups = state.groups.filter(function (g) { return g.id !== grp.id; });
            if (state.activeGroupId === grp.id) {
              state.activeGroupId = state.groups[0] ? state.groups[0].id : null;
              state.mobileThreadOpen = false;
            }
            persistAll();
            closeModal('generic-modal');
            toast('Đã xóa nhóm chat.', 'success');
            renderMessages();
          }
        });
      };
    }
  }

  function renderLevelsTabPage() {
    var u = state.currentUser;
    var prog = getLevelProgress(u.xp || 0, u.level || 1);
    var claimedSet = new Set(u.claimedLevelRewards || []);
    var badges = u.badges || ['Thành viên mới'];
    var claimableCount = 0;
    for (var lv = 1; lv <= prog.level; lv++) {
      if (!claimedSet.has(lv)) claimableCount++;
    }
    var allLevels = [];
    for (var i = 1; i <= MAX_LEVEL; i++) allLevels.push(i);
    var lvPage = paginateSlice(allLevels, 'levels', 20);
    var fromLv = lvPage.items[0] || 1;
    var toLv = lvPage.items[lvPage.items.length - 1] || 20;

    var sumEl = document.getElementById('profile-levels-summary');
    if (sumEl) {
      sumEl.innerHTML =
        '<div class="min-w-0">' +
        '<strong>' + escapeHtml(getLevelTierName(prog.level)) + ' · Cấp ' + prog.level + ' / 100</strong>' +
        '<div class="page-sub tabular no-margin">Mỗi cấp nhận Kim cương &amp; Xu riêng · Huy hiệu (' + badges.length + '): ' + escapeHtml(badges.join(' · ')) + '</div>' +
        '</div>' +
        '<div class="row shrink-0">' +
        '<span class="tabular fw-700 text-accent">' + claimableCount + ' mốc chờ nhận</span>' +
        '<button type="button" id="profile-levels-claim-all-btn" class="btn btn-primary btn-sm"' + (claimableCount <= 0 ? ' disabled' : '') + '>Nhận tất cả</button>' +
        '</div>';
    }
    var gridEl = document.getElementById('profile-levels-grid');
    if (gridEl) gridEl.innerHTML = buildLevelTilesHtml(prog.level, claimedSet, fromLv, toLv);
    var pagEl = document.getElementById('profile-levels-pagination');
    if (pagEl) {
      var jumpPage = Math.max(1, Math.ceil(prog.level / 20));
      var extra = jumpPage !== lvPage.page
        ? '<button type="button" class="page-btn" data-page-key="levels" data-page-num="' + jumpPage + '">Cấp của tôi</button>'
        : '';
      var pagHtml = renderPaginationHtml('levels', lvPage, extra);
      pagEl.innerHTML = pagHtml;
      pagEl.classList.toggle('hidden', !pagHtml);
    }
  }

  function openLevelsModal() {
    var prog = getLevelProgress(state.currentUser.xp || 0, state.currentUser.level || 1);
    state.pagination.levels = Math.max(1, Math.ceil(prog.level / 20));
    navigate('levels', null, { scrollToProfileTabs: true });
  }

  async function claimLevelRewards(levelOrAll) {
    if (isOffline()) {
      toast('Đang ngoại tuyến. Nhận thưởng Kim cương & Xu cần kết nối mạng.', 'error');
      return;
    }
    var u = state.currentUser;
    if (isHttpOrigin()) {
      if (!requireServerWalletSession('nhận thưởng cấp độ')) return;
      try {
        var payload = levelOrAll === 'all' ? { claimAll: true } : { level: Number(levelOrAll) };
        var res = await apiFetch('/api/levels/claim', { method: 'POST', body: JSON.stringify(payload) });
        if (res && res.user) {
          applyServerUser(res.user);
          if (res.gemsAdded || res.coinsAdded) {
            addTransaction('gems', 'reward', res.gemsAdded || 0, 'Nhận thưởng cấp độ');
            addTransaction('coins', 'reward', res.coinsAdded || 0, 'Nhận thưởng cấp độ');
          }
          playUiSound('reward');
          toast('Đã nhận +' + formatNumber(res.gemsAdded) + ' Kim cương và +' + formatNumber(res.coinsAdded) + ' Xu!', 'success');
          renderAll();
        }
      } catch (err) {
        toast((err && err.message) || 'Không thể nhận thưởng cấp độ lúc này.', 'error');
      }
      return;
    }

    var prog = getLevelProgress(u.xp || 0, u.level || 1);
    var claimed = new Set(u.claimedLevelRewards || []);
    var targets = [];
    if (levelOrAll === 'all') {
      for (var lv = 1; lv <= prog.level; lv++) if (!claimed.has(lv)) targets.push(lv);
    } else {
      var targetLv = clampLevel(levelOrAll);
      if (targetLv <= prog.level && !claimed.has(targetLv)) targets.push(targetLv);
    }
    if (!targets.length) {
      toast('Không có mốc cấp độ nào sẵn sàng nhận.', 'error');
      return;
    }
    var gAdd = 0;
    var cAdd = 0;
    targets.forEach(function (lv) {
      var r = getLevelReward(lv);
      gAdd += r.gems;
      cAdd += r.coins;
      claimed.add(lv);
      if (r.badge && (u.badges || []).indexOf(r.badge) === -1) {
        u.badges = (u.badges || []).concat([r.badge]);
      }
    });
    u.gems = (u.gems || 0) + gAdd;
    u.coins = (u.coins || 0) + cAdd;
    u.claimedLevelRewards = Array.from(claimed).sort(function (a, b) { return a - b; });
    addTransaction('gems', 'reward', gAdd, 'Nhận thưởng cấp độ (' + targets.length + ' mốc)');
    addTransaction('coins', 'reward', cAdd, 'Nhận thưởng cấp độ (' + targets.length + ' mốc)');
    persistAll();
    playUiSound('reward');
    toast('Đã nhận +' + formatNumber(gAdd) + ' Kim cương và +' + formatNumber(cAdd) + ' Xu!', 'success');
    renderAll();
  }

  function openCharacterRoom(charId) {
    var c = getChar(charId);
    if (!c) return;
    if (c.isVipOnly && !isVipUser()) {
      toast('Nhân vật này dành riêng cho thành viên VIP.', 'error');
      return;
    }
    if (c.tokenPrice > 0 && state.unlockedChars.indexOf(c.id) === -1 && c.authorId !== state.currentUser.uid) {
      if (!requireServerWalletSession('mở khóa nhân vật bằng Kim cương')) return;
      if ((state.currentUser.gems || 0) < c.tokenPrice) {
        toast('Bạn cần ' + c.tokenPrice + ' Kim cương để mở khóa nhân vật này.', 'error');
        return;
      }
      openGenericModal(
        'Mở khóa nhân vật',
        '<p class="no-margin">Mở khóa <strong>' + escapeHtml(c.name) + '</strong> với giá <strong>' + c.tokenPrice + ' Kim cương</strong>?</p>',
        '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Hủy</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="confirm-unlock-char-btn">Mở khóa ngay</button>'
      );
      document.getElementById('confirm-unlock-char-btn').onclick = async function () {
        if (isHttpOrigin()) {
          if (!requireServerWalletSession('mở khóa nhân vật')) return;
          try {
            var res = await apiFetch('/api/wallet/unlock-character', {
              method: 'POST',
              body: JSON.stringify({ charId: c.id, tokenPrice: c.tokenPrice })
            });
            if (res && res.user) {
              applyServerUser(res.user);
              addTransaction('gems', 'spend', -c.tokenPrice, 'Mở khóa ' + c.name);
              closeModal('generic-modal');
              navigate('chat', c.id);
            }
          } catch (err) {
            toast((err && err.message) || 'Không thể mở khóa nhân vật.', 'error');
          }
          return;
        }
        state.currentUser.gems -= c.tokenPrice;
        state.unlockedChars.push(c.id);
        addTransaction('gems', 'spend', -c.tokenPrice, 'Mở khóa ' + c.name);
        persistAll();
        closeModal('generic-modal');
        navigate('chat', c.id);
      };
      return;
    }
    navigate('chat', c.id);
  }

  function getDefaultQuickReplies(c, lastMsg) {
    var snippet = String((lastMsg && lastMsg.content) || '').toLowerCase();
    if (snippet.indexOf('?') !== -1) {
      return ['*Mỉm cười gật đầu* Đúng rồi đấy, kể tiếp đi!', 'Mình cũng đang nghĩ giống bạn vậy.', 'Thật ra mình có một ý tưởng thú vị hơn...'];
    }
    if (c && c.category === 'Kỳ ảo') {
      return ['*Quan sát xung quanh* Có bí mật gì ở đây vậy?', 'Hãy dẫn mình đi sâu hơn vào nơi này.', 'Mình tin bạn hoàn toàn!'];
    }
    return ['Kể cho mình nghe thêm chi tiết nhé!', '*Mỉm cười lắng nghe* Ý hay đấy!', 'Hôm nay tâm trạng của bạn thế nào?'];
  }

  async function fetchAiQuickReplies() {
    if (isOffline()) {
      toast('Đang ngoại tuyến. Không thể tạo gợi ý AI mới lúc này.', 'error');
      return;
    }
    var c = getChar(state.activeCharId);
    var msgs = c ? getChatMessages(c.id) : [];
    var lastBot = msgs.slice().reverse().find(function (m) { return m.role === 'assistant'; });
    if (!c || !lastBot) return;
    var suggestions = [];
    if (isHttpOrigin()) {
      try {
        var res = await apiFetch('/api/ai/suggest-replies', {
          method: 'POST',
          body: JSON.stringify({ characterName: c.name, lastAssistantMessage: lastBot.content })
        });
        suggestions = res.suggestions || [];
      } catch (_e) {
        suggestions = [];
      }
    }
    if (!suggestions.length) {
      suggestions = getDefaultQuickReplies(c, lastBot);
    }
    state.chatQuickReplies[lastBot.id] = suggestions;
    renderChatRoom();
    toast('Đã cập nhật gợi ý câu trả lời!', 'success');
  }

  async function requestAiReplyForCharacter(c, extraMessages) {
    if (isOffline()) {
      updateConnectivityUi();
      toast('Đang ngoại tuyến. Kết nối mạng để trò chuyện với AI.', 'error');
      return;
    }
    var activeMod = state.chatModules.find(function (m) { return m.id === state.activeModuleId; }) || state.chatModules[0];
    var modGemsCost = Math.max(2, Math.min(100, Number(activeMod && activeMod.gemsCost) || 2));
    if (isHttpOrigin() && (!state.authToken || !state.currentUser || state.currentUser.isGuest || isLocalDemoAccount())) {
      toast('Mô-đun AI yêu cầu đăng nhập tài khoản (2–100 Kim cương/lượt).', 'error');
      openModal('auth-modal');
      return;
    }
    if ((state.currentUser.gems || 0) < modGemsCost) {
      toast('Không đủ ' + modGemsCost + ' Kim cương cho ' + (activeMod ? activeMod.name : 'mô-đun này') + ' (hiện có ' + (state.currentUser.gems || 0) + ' KC).', 'error');
      return;
    }

    var sendBtn = document.getElementById('chat-send-btn');
    state.isSendingChat = true;
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.classList.add('is-loading');
      sendBtn.setAttribute('aria-label', 'Đang gửi');
    }
    renderChatRoom();

    var activePersona = getActivePersona();
    var personaPayload = activePersona
      ? { name: activePersona.name, bio: activePersona.bio }
      : { name: state.currentUser.displayName, bio: state.currentUser.bio };

    if (!Array.isArray(state.chats[c.id])) state.chats[c.id] = getChatMessages(c.id);
    var historyToSend = state.chats[c.id].slice(-18);
    if (Array.isArray(extraMessages) && extraMessages.length) {
      historyToSend = historyToSend.concat(extraMessages);
    }

    var replyText = '';
    var apiFailed = false;
    var streamDraftIndex = -1;
    var streamBubbleEl = null;
    try {
      if (isHttpOrigin()) {
        var lenSel = document.getElementById('chat-length-select');
        var targetChatUrl = '/api/chat';
        var apiBase = getApiBaseUrl();
        if (apiBase) targetChatUrl = apiBase + targetChatUrl;
        var chatHeaders = { 'Content-Type': 'application/json' };
        if (state.authToken) chatHeaders.Authorization = 'Bearer ' + state.authToken;

        var chatRes = await fetch(targetChatUrl, {
          method: 'POST',
          headers: chatHeaders,
          body: JSON.stringify({
            character: {
              name: c.name,
              personality: c.personality,
              worldLore: c.worldLore,
              tone: c.tone,
              language: c.language || 'vi'
            },
            messages: historyToSend,
            persona: personaPayload,
            memoryNote: state.chatMemories[c.id] || '',
            responseLength: lenSel ? lenSel.value : 'medium',
            responseSpeed: state.chatSpeed || 'auto',
            stream: true,
            moduleId: state.activeModuleId,
            affection: getAffectionInfo(c.id)
          })
        });

        var contentType = (chatRes.headers.get('content-type') || '').toLowerCase();
        if (!chatRes.ok) {
          var errData = await chatRes.json().catch(function () { return null; });
          throw new Error((errData && errData.error) || 'Lỗi kết nối máy chủ (' + chatRes.status + ')');
        }

        if (contentType.indexOf('text/event-stream') !== -1 && chatRes.body && chatRes.body.getReader) {
          var reader = chatRes.body.getReader();
          var decoder = new TextDecoder();
          var sseBuffer = '';
          var streamMeta = null;
          var botAvHtml = renderAvatarHtml(c.avatarUrl, c.name, c.name);
          var logContainer = document.getElementById('chat-messages-log');
          var typingInd = document.getElementById('chat-typing-indicator');

          var ensureStreamDraft = function () {
            if (streamDraftIndex !== -1) return;
            if (typingInd) typingInd.classList.add('hidden');
            state.chats[c.id].push({
              id: uid('a'),
              role: 'assistant',
              content: '',
              createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
            });
            streamDraftIndex = state.chats[c.id].length - 1;
            if (logContainer) {
              var emptyStateEl = logContainer.querySelector('.chat-empty-state');
              if (emptyStateEl) emptyStateEl.remove();
              var turnWrap = document.createElement('div');
              turnWrap.className = 'chat-turn chat-turn--bot';
              turnWrap.innerHTML =
                '<div class="chat-turn-avatar">' + botAvHtml + '</div>' +
                '<div class="chat-turn-content">' +
                '<div class="chat-turn-bubble"></div>' +
                '<div class="chat-turn-actions"><span>' + escapeHtml(state.chats[c.id][streamDraftIndex].createdAt) + '</span>' +
                '<button type="button" class="chat-msg-copy" data-copy-msg="' + streamDraftIndex + '">Sao chép</button>' +
                '<button type="button" class="chat-msg-del" data-del-chat-msg="' + streamDraftIndex + '">Xóa</button></div>' +
                '</div>';
              streamBubbleEl = turnWrap.querySelector('.chat-turn-bubble');
              logContainer.appendChild(turnWrap);
            }
          };

          var handleSseLine = function (rawLine) {
            var trimmed = rawLine.trim();
            if (!trimmed || trimmed.indexOf('data:') !== 0) return;
            var jsonStr = trimmed.slice(5).trim();
            if (!jsonStr) return;
            var payload = null;
            try { payload = JSON.parse(jsonStr); } catch (_e) { return; }
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.text) {
              replyText += payload.text;
              ensureStreamDraft();
              state.chats[c.id][streamDraftIndex].content = replyText;
              if (streamBubbleEl) streamBubbleEl.textContent = replyText;
              if (logContainer) logContainer.scrollTop = logContainer.scrollHeight;
            }
            if (payload.done) {
              streamMeta = payload;
            }
          };

          while (true) {
            var chunk = await reader.read();
            if (chunk.done) break;
            sseBuffer += decoder.decode(chunk.value, { stream: true });
            var lines = sseBuffer.split('\n');
            sseBuffer = lines.pop() || '';
            for (var li = 0; li < lines.length; li++) {
              handleSseLine(lines[li]);
            }
          }
          if (sseBuffer.trim()) handleSseLine(sseBuffer);

          if (streamMeta && streamMeta.user) {
            applyServerUser(streamMeta.user);
            if (streamMeta.gemsCost > 0) addTransaction('gems', 'spend', -streamMeta.gemsCost, 'Chat mô-đun ' + (streamMeta.moduleName || (activeMod ? activeMod.name : '')));
            renderTopAndSidebar();
          }
        } else {
          var res = await chatRes.json();
          replyText = res && res.reply ? res.reply : '';
          if (res && res.user) {
            applyServerUser(res.user);
            if (res.gemsCost > 0) addTransaction('gems', 'spend', -res.gemsCost, 'Chat mô-đun ' + (res.moduleName || ''));
            else if (res.goldCost > 0) addTransaction('coins', 'spend', -res.goldCost, 'Chat mô-đun ' + (res.moduleName || ''));
            renderTopAndSidebar();
          }
        }
      }
    } catch (err) {
      apiFailed = true;
      if (streamDraftIndex !== -1 && !replyText.trim()) {
        state.chats[c.id].splice(streamDraftIndex, 1);
      }
      toast('Chưa nhận được phản hồi AI: ' + (err && err.message ? err.message : 'lỗi kết nối.'), 'error');
    } finally {
      state.isSendingChat = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.classList.remove('is-loading');
        sendBtn.setAttribute('aria-label', 'Gửi');
      }
    }

    if (apiFailed) {
      renderChatRoom();
      return;
    }

    if (!replyText) {
      replyText = extraMessages && extraMessages.length
        ? '*' + c.name + ' khẽ nghiêng đầu, tiếp tục câu chuyện* ...Và điều khiến mình nhớ mãi chính là khoảnh khắc bạn xuất hiện ở đây.'
        : '*' + c.name + ' lắng nghe chăm chú* Mình hiểu điều bạn vừa chia sẻ. Hãy kể thêm cho mình nghe nhé!';
    }

    if (streamDraftIndex === -1) {
      state.chats[c.id].push({
        id: uid('a'),
        role: 'assistant',
        content: replyText,
        createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      });
    } else if (state.chats[c.id][streamDraftIndex]) {
      state.chats[c.id][streamDraftIndex].content = replyText;
    }
    persistAll();
    renderChatRoom();
  }

  async function continueAiStory() {
    if (isOffline()) {
      updateConnectivityUi();
      toast('Đang ngoại tuyến. Kết nối mạng để viết tiếp cùng AI.', 'error');
      return;
    }
    if (state.isSendingChat) return;
    var c = getChar(state.activeCharId) || state.characters[0];
    if (!c) return;
    if (!Array.isArray(state.chats[c.id])) state.chats[c.id] = getChatMessages(c.id);
    bumpAffection(c.id, 1);
    playUiSound('send');
    await requestAiReplyForCharacter(c, [
      { role: 'user', content: '(Hãy viết tiếp mạch truyện tự nhiên ngay sau lời thoại vừa rồi của bạn, không lặp lại ý cũ.)' }
    ]);
    awardXp(8);
  }

  function openPersonasModal() {
    var list = state.personas || [];
    var rows = list.length
      ? list.map(function (p) {
          var isAct = p.id === state.activePersonaId;
          return (
            '<div class="card-soft row-between">' +
            '<div class="min-w-0"><strong>' + escapeHtml(p.name) + (isAct ? ' (Đang dùng)' : '') + '</strong>' +
            '<div class="meta-line truncate">' + escapeHtml(p.bio || 'Không có mô tả') + '</div></div>' +
            '<div class="row shrink-0">' +
            '<button type="button" class="btn btn-sm ' + (isAct ? 'btn-primary' : '') + '" data-select-persona="' + escapeHtml(p.id) + '">' + (isAct ? 'Đang chọn' : 'Chọn') + '</button>' +
            '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle" data-del-persona="' + escapeHtml(p.id) + '">Xóa</button>' +
            '</div></div>'
          );
        }).join('')
      : '<div class="empty-state">Chưa có hồ sơ nhập vai nào. Hãy tạo vai diễn riêng của bạn bên trên!</div>';

    openGenericModal(
      'Hồ sơ nhập vai (Persona)',
      '<div class="stack-sm">' +
      '<div class="card-soft stack-sm">' +
      '<strong>Tạo hồ sơ mới</strong>' +
      '<input id="persona-new-name" class="input" maxlength="60" placeholder="Tên nhân vật của bạn (VD: Thám tử Minh)..." />' +
      '<textarea id="persona-new-bio" class="textarea" rows="2" maxlength="350" placeholder="Ngoại hình, tính cách, thân phận khi trò chuyện với AI..."></textarea>' +
      '<div class="row-between">' +
      '<button type="button" class="btn btn-ghost btn-sm" id="persona-use-default-btn">Dùng mặc định</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="persona-add-btn">+ Thêm hồ sơ</button>' +
      '</div></div>' +
      rows +
      '</div>'
    );

    var addBtn = document.getElementById('persona-add-btn');
    var defBtn = document.getElementById('persona-use-default-btn');
    if (addBtn) {
      addBtn.onclick = function () {
        var name = document.getElementById('persona-new-name').value.trim();
        var bio = document.getElementById('persona-new-bio').value.trim();
        if (!name) {
          toast('Vui lòng nhập tên hồ sơ nhập vai.', 'error');
          return;
        }
        var p = { id: uid('prs'), name: name, bio: bio };
        state.personas.unshift(p);
        state.activePersonaId = p.id;
        persistAll();
        toast('Đã tạo & kích hoạt hồ sơ "' + name + '"!', 'success');
        renderChatRoom();
        openPersonasModal();
      };
    }
    if (defBtn) {
      defBtn.onclick = function () {
        state.activePersonaId = '';
        persistAll();
        toast('Đã chuyển về hồ sơ mặc định.', 'success');
        renderChatRoom();
        openPersonasModal();
      };
    }
  }

  async function sendChatMessage(textOverride) {
    if (isOffline()) {
      updateConnectivityUi();
      toast('Đang ngoại tuyến. Không thể gửi tin nhắn AI lúc này.', 'error');
      return;
    }
    if (state.isSendingChat) return;
    var input = document.getElementById('chat-message-input');
    var rawText = textOverride != null ? String(textOverride) : input ? input.value : '';
    var cleanText = rawText.trim();
    if (!cleanText && state.pendingMedia.images.length === 0 && state.pendingMedia.videos.length === 0) return;

    var c = getChar(state.activeCharId) || state.characters[0];
    if (!c) return;
    if (!Array.isArray(state.chats[c.id])) state.chats[c.id] = getChatMessages(c.id);

    var userMsg = {
      id: uid('u'),
      role: 'user',
      content: cleanText,
      images: state.pendingMedia.images.slice(),
      videos: state.pendingMedia.videos.slice(),
      createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };
    state.chats[c.id].push(userMsg);
    if (input && textOverride == null) {
      input.value = '';
      input.style.height = 'auto';
    }
    state.pendingMedia = { images: [], videos: [] };
    document.getElementById('chat-suggest-row').classList.add('hidden');
    c.chatCount = (c.chatCount || 0) + 1;
    bumpAffection(c.id, 3);
    trackMission('ms-d1', 1);
    playUiSound('send');
    persistAll();

    await requestAiReplyForCharacter(c);
    awardXp(15);
  }

  function openMemoryModal() {
    var c = getChar(state.activeCharId) || state.characters[0];
    if (!c) return;
    var curMem = state.chatMemories[c.id] || '';
    openGenericModal(
      'Bộ nhớ cuộc trò chuyện · ' + c.name,
      '<div class="stack-sm"><label for="chat-memory-input">Ghi chú để AI luôn nhớ xuyên suốt cuộc trò chuyện</label>' +
      '<textarea id="chat-memory-input" class="textarea" maxlength="1200" placeholder="Ví dụ: Chúng ta đang cùng điều tra vụ mất tích tại thư viện tầng 4, mình tên là An...">' + escapeHtml(curMem) + '</textarea></div>',
      '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Đóng</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="save-memory-btn">Lưu bộ nhớ</button>'
    );
    document.getElementById('save-memory-btn').onclick = function () {
      var nextMem = document.getElementById('chat-memory-input').value.trim();
      state.chatMemories[c.id] = nextMem;
      persistAll();
      closeModal('generic-modal');
      renderChatRoom();
      toast('Đã cập nhật bộ nhớ ngữ cảnh cho ' + c.name + '.', 'success');
    };
  }

  var _phoneCallTimer = null;

  function clearPhoneTimers() {
    if (_phoneCallTimer) {
      clearInterval(_phoneCallTimer);
      _phoneCallTimer = null;
    }
  }

  async function openCharacterPhone() {
    clearPhoneTimers();
    var c = getChar(state.activeCharId) || state.characters[0];
    if (!c) return;
    var aff = getAffectionInfo(c.id);
    var box = document.getElementById('phone-modal-content');
    if (!box) return;

    var now = new Date();
    var timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    var dateStr = now.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' });

    function statusBarHtml() {
      return (
        '<div class="phone-statusbar">' +
        '<span>' + escapeHtml(timeStr) + '</span>' +
        '<div class="phone-dynamic-island" aria-hidden="true"><span class="phone-camera-lens"></span></div>' +
        '<div class="phone-status-icons" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="15" width="3" height="6" rx="1"/><rect x="7" y="11" width="3" height="10" rx="1"/><rect x="12" y="7" width="3" height="14" rx="1"/><rect x="17" y="3" width="3" height="18" rx="1"/></svg>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/></svg>' +
        '<svg viewBox="0 0 26 24" fill="none"><rect x="1" y="6" width="20" height="12" rx="3" stroke="currentColor" stroke-width="1.8"/><rect x="3.5" y="8.5" width="13" height="7" rx="1.2" fill="currentColor"/><path d="M23 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '</div></div>'
      );
    }

    function homeBarHtml() {
      return '<div class="phone-home-indicator-wrap"><button type="button" class="phone-home-indicator" data-phone-app="home" aria-label="Về màn hình chính"></button></div>';
    }

    box.innerHTML =
      '<div class="phone-bezel-screen">' +
      statusBarHtml() +
      '<div class="phone-home" style="justify-content:center;align-items:center;text-align:center;">' +
      '<div class="phone-owner-avatar" style="width:64px;height:64px;border-radius:18px;">' + renderAvatarHtml(c.avatarUrl, c.name, c.name) + '</div>' +
      '<div style="font-size:15px;font-weight:700;">' + escapeHtml(c.name) + '</div>' +
      '<div style="font-size:12px;opacity:.75;">Đang mở khóa điện thoại...</div>' +
      '</div>' +
      homeBarHtml() +
      '</div>';
    openModal('phone-modal');

    var data = null;
    if (isHttpOrigin() && !isOffline()) {
      try {
        var res = await apiFetch('/api/ai/character-phone', {
          method: 'POST',
          body: JSON.stringify({
            character: c,
            userName: (getActivePersona() ? getActivePersona().name : state.currentUser.displayName),
            recentMessages: getChatMessages(c.id).slice(-6)
          })
        });
        data = res && res.phoneData ? res.phoneData : null;
      } catch (_e) {
        data = null;
      }
    }

    var activeUserName = getActivePersona() ? getActivePersona().name : (state.currentUser.displayName || 'Bạn');
    if (!data) {
      data = {
        userNickname: activeUserName,
        userNote: 'Người mình luôn muốn nhắn tin mỗi tối.',
        npcContacts: [
          {
            name: 'Lan Anh',
            phone: '0912 348 920',
            role: 'Bạn thân',
            messages: [
              { fromChar: false, text: 'Tối nay đi uống trà không?' },
              { fromChar: true, text: 'Chưa biết nữa, mình đang bận nhắn với ' + activeUserName + '.' }
            ]
          },
          {
            name: 'Hoàng Nam',
            phone: '0984 510 332',
            role: 'Đồng nghiệp',
            messages: [
              { fromChar: false, text: 'Gửi giúp mình tài liệu sáng mai nhé.' },
              { fromChar: true, text: 'Ok, lát nữa mình gửi qua email.' }
            ]
          }
        ],
        smsWithUser: [
          { fromChar: true, text: 'Hôm nay của bạn thế nào rồi?' },
          { fromChar: false, text: 'Cũng ổn, chỉ hơi bận một chút thôi.' },
          { fromChar: true, text: 'Lúc nào rảnh nhắn mình nghe nha.' }
        ],
        notes: [
          { title: 'Nghĩ về ' + activeUserName, body: 'Nói chuyện với người này lúc nào cũng thấy dễ chịu.' },
          { title: 'Việc cần làm', body: 'Mua trà hoa nhài, dọn bàn học, đọc nốt chương 4.' },
          { title: 'Quán muốn ghé', body: 'Tiệm sách cũ ở góc phố gần công viên.' }
        ],
        searches: ['Quán cafe yên tĩnh mở muộn', 'Quà tặng ý nghĩa cho bạn', 'Thời tiết cuối tuần', 'Nhạc lo-fi đọc sách'],
        events: [
          { title: 'Gặp gỡ cuối tuần lúc 16:00' },
          { title: 'Hoàn thành kế hoạch cá nhân' }
        ],
        diaryEntry: {
          title: 'Một ngày nhẹ nhàng',
          content: 'Hôm nay mình đã dành thời gian đọc lại vài tin nhắn cũ với ' + activeUserName + '. Tự nhiên thấy lòng yên bình hẳn.'
        }
      };
    }

    var phoneState = {
      app: 'home',
      threadIdx: -1, // -1 = user thread, 0.. = npcContacts index
      dialNumber: '',
      callingTarget: null,
      callSec: 0,
      cartCount: 2,
      orderedIds: {}
    };

    var shopItems = [
      { id: 'sp-1', name: 'Trà hoa nhài thượng hạng', price: '85.000₫', status: 'Đang giao' },
      { id: 'sp-2', name: 'Sổ tay bìa vải tối giản', price: '120.000₫', status: 'Trong giỏ' },
      { id: 'sp-3', name: 'Đèn bàn ánh sáng ấm', price: '240.000₫', status: 'Yêu thích' }
    ];

    function iconSvg(kind) {
      var map = {
        sms: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/></svg>',
        call: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1z"/></svg>',
        notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
        map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
        wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M16 14h2"/></svg>',
        shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>',
        cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
        diary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
        web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>'
      };
      return map[kind] || '';
    }

    function appTileHtml(appKey, label, iconClass, badge) {
      return (
        '<button type="button" class="phone-app-tile" data-phone-app="' + appKey + '">' +
        '<span class="phone-app-icon ' + iconClass + '">' + iconSvg(appKey) +
        (badge ? '<span class="phone-app-badge">' + badge + '</span>' : '') +
        '</span>' +
        '<span class="phone-app-label">' + escapeHtml(label) + '</span>' +
        '</button>'
      );
    }

    function formatCallTime(sec) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function renderPhone() {
      var isHome = phoneState.app === 'home';
      var isCalling = phoneState.app === 'calling';
      var screenCls = 'phone-bezel-screen' + (isCalling ? ' is-call-active' : (isHome ? '' : ' is-app-open'));
      var bodyHtml = '';

      if (isHome) {
        var npcCount = Array.isArray(data.npcContacts) ? data.npcContacts.length : 0;
        bodyHtml =
          '<div class="phone-home">' +
          '<div class="phone-hero-clock">' +
          '<div class="phone-hero-time">' + escapeHtml(timeStr) + '</div>' +
          '<div class="phone-hero-date">' + escapeHtml(dateStr) + '</div>' +
          '</div>' +
          '<div class="phone-owner-widget">' +
          '<div class="phone-owner-avatar">' + renderAvatarHtml(c.avatarUrl, c.name, c.name) + '</div>' +
          '<div class="phone-owner-meta">' +
          '<div class="phone-owner-name">' + escapeHtml(c.name) + '</div>' +
          '<div class="phone-owner-sub">' + escapeHtml(aff.stage) + ' · ' + aff.score + '/500</div>' +
          '</div></div>' +
          '<div class="phone-app-grid">' +
          appTileHtml('sms', 'Tin nhắn', 'phone-icon--sms', npcCount + 1) +
          appTileHtml('call', 'Gọi điện', 'phone-icon--call', 0) +
          appTileHtml('notes', 'Ghi chú', 'phone-icon--notes', 0) +
          appTileHtml('map', 'Định vị', 'phone-icon--map', 0) +
          appTileHtml('wallet', 'Ví tiền', 'phone-icon--wallet', 0) +
          appTileHtml('shop', 'Shopper', 'phone-icon--shop', phoneState.cartCount) +
          appTileHtml('cal', 'Lịch', 'phone-icon--cal', 0) +
          appTileHtml('diary', 'Nhật ký', 'phone-icon--diary', 0) +
          '</div>' +
          '<div class="phone-dock">' +
          appTileHtml('call', 'Gọi', 'phone-icon--call', 0) +
          appTileHtml('sms', 'SMS', 'phone-icon--sms', 0) +
          appTileHtml('web', 'Web', 'phone-icon--web', 0) +
          appTileHtml('map', 'Bản đồ', 'phone-icon--map', 0) +
          '</div></div>';
      } else if (isCalling) {
        var target = phoneState.callingTarget || { name: c.name, phone: '0908 112 456' };
        bodyHtml =
          '<div class="phone-call-screen">' +
          '<div>' +
          '<div class="phone-call-avatar">' + renderAvatarHtml(c.avatarUrl, target.name, target.name) + '</div>' +
          '<div style="font-size:20px;font-weight:700;">' + escapeHtml(target.name) + '</div>' +
          '<div style="font-size:13px;opacity:.75;margin-top:4px;">' + escapeHtml(target.phone || '') + '</div>' +
          '<div id="phone-call-timer" style="font-size:14px;color:#86efac;margin-top:10px;font-variant-numeric:tabular-nums;">' +
          (phoneState.callSec > 0 ? formatCallTime(phoneState.callSec) : 'Đang gọi...') +
          '</div></div>' +
          '<div>' +
          '<button type="button" class="phone-call-btn phone-call-btn--end" data-phone-end-call aria-label="Kết thúc cuộc gọi">' +
          '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="transform:rotate(135deg);"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1z"/></svg>' +
          '</button>' +
          '<div style="font-size:11.5px;opacity:.7;margin-top:8px;">Kết thúc</div>' +
          '</div></div>';
      } else if (phoneState.app === 'sms') {
        if (phoneState.threadIdx === -1) {
          var smsList = Array.isArray(data.smsWithUser) ? data.smsWithUser : [];
          var draftHtml = aff.score >= 90
            ? '<div class="phone-note-card"><strong style="font-size:12px;">Bản nháp chưa gửi (Mở ở 90+ thiện cảm)</strong><div style="font-size:12px;margin-top:4px;">"Hôm nay nhìn thấy bạn mỉm cười làm buổi tối của mình nhẹ nhõm hẳn..."</div></div>'
            : '<div class="phone-list-card"><div class="phone-muted">Tin nhắn nháp bí mật mở ở 90/500 thiện cảm (hiện tại: ' + aff.score + '/500).</div></div>';
          bodyHtml =
            '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">' + escapeHtml(data.userNickname || activeUserName) + '</span><span></span></div>' +
            '<div class="phone-app-body">' +
            '<div class="phone-sms-thread">' +
            smsList.map(function (m) {
              return '<div class="phone-bubble ' + (m.fromChar ? 'phone-bubble--out' : 'phone-bubble--in') + '">' + escapeHtml(m.text) + '</div>';
            }).join('') +
            '</div>' +
            draftHtml +
            ((data.npcContacts || []).length
              ? '<div class="phone-muted" style="margin-top:6px;">Cuộc trò chuyện khác</div>' +
                (data.npcContacts || []).map(function (npc, idx) {
                  var last = (npc.messages && npc.messages.length) ? npc.messages[npc.messages.length - 1].text : '';
                  return (
                    '<button type="button" class="phone-thread-btn" data-phone-thread="' + idx + '">' +
                    '<span class="phone-contact-dot">' + escapeHtml((npc.name || 'N').slice(0, 1)) + '</span>' +
                    '<span style="min-width:0;flex:1;"><strong style="font-size:13px;display:block;">' + escapeHtml(npc.name) + '</strong>' +
                    '<span class="phone-muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(last) + '</span></span>' +
                    '</button>'
                  );
                }).join('')
              : '') +
            '</div>';
        } else {
          var npcObj = (data.npcContacts || [])[phoneState.threadIdx];
          bodyHtml =
            '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-thread="-1">&lsaquo; Tin nhắn</button><span class="phone-app-title">' + escapeHtml(npcObj ? npcObj.name : 'Liên hệ') + '</span>' +
            (npcObj ? '<button type="button" class="phone-mini-btn" data-phone-dial-name="' + escapeHtml(npcObj.name) + '" data-phone-dial-num="' + escapeHtml(npcObj.phone || '') + '">Gọi</button>' : '<span></span>') +
            '</div>' +
            '<div class="phone-app-body"><div class="phone-sms-thread">' +
            ((npcObj && npcObj.messages) || []).map(function (m) {
              return '<div class="phone-bubble ' + (m.fromChar ? 'phone-bubble--out' : 'phone-bubble--in') + '">' + escapeHtml(m.text) + '</div>';
            }).join('') +
            '</div></div>';
        }
      } else if (phoneState.app === 'call') {
        var digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Điện thoại</span><span></span></div>' +
          '<div class="phone-app-body">' +
          '<div class="phone-list-card">' +
          '<div class="phone-row-between"><div><strong style="font-size:13px;">' + escapeHtml(data.userNickname || activeUserName) + '</strong><div class="phone-muted">' + escapeHtml(data.userNote || '') + '</div></div>' +
          '<button type="button" class="phone-mini-btn phone-mini-btn--primary" data-phone-dial-name="' + escapeHtml(data.userNickname || activeUserName) + '" data-phone-dial-num="0901 234 567">Gọi</button></div></div>' +
          (data.npcContacts || []).map(function (npc) {
            return (
              '<div class="phone-list-card"><div class="phone-row-between">' +
              '<div><strong style="font-size:13px;">' + escapeHtml(npc.name) + '</strong><div class="phone-muted">' + escapeHtml(npc.role || '') + ' · ' + escapeHtml(npc.phone || '') + '</div></div>' +
              '<button type="button" class="phone-mini-btn" data-phone-dial-name="' + escapeHtml(npc.name) + '" data-phone-dial-num="' + escapeHtml(npc.phone || '') + '">Gọi</button>' +
              '</div></div>'
            );
          }).join('') +
          '<div class="phone-dial-display phone-row-between" style="padding:6px 10px;"><span style="width:28px;"></span><span style="flex:1;text-align:center;">' + escapeHtml(phoneState.dialNumber || 'Nhập số...') + '</span>' +
          (phoneState.dialNumber ? '<button type="button" class="phone-mini-btn" data-phone-backspace aria-label="Xóa số" style="padding:4px 8px;">⌫</button>' : '<span style="width:28px;"></span>') +
          '</div>' +
          '<div class="phone-keypad">' +
          digits.map(function (d) {
            return '<button type="button" class="phone-key-btn" data-phone-key="' + d + '">' + d + '</button>';
          }).join('') +
          '</div>' +
          '<button type="button" class="phone-call-btn" data-phone-dial-num="' + escapeHtml(phoneState.dialNumber || '0908 112 456') + '" data-phone-dial-name="' + escapeHtml(phoneState.dialNumber || c.name) + '" aria-label="Bắt đầu gọi">' +
          iconSvg('call').replace('<svg', '<svg width="24" height="24"') +
          '</button></div>';
      } else if (phoneState.app === 'notes') {
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Ghi chú</span><span></span></div>' +
          '<div class="phone-app-body">' +
          (data.notes || []).map(function (n) {
            return '<div class="phone-note-card"><strong style="font-size:13px;display:block;margin-bottom:4px;">' + escapeHtml(n.title) + '</strong><div style="font-size:12.5px;line-height:1.45;">' + escapeHtml(n.body) + '</div></div>';
          }).join('') +
          '</div>';
      } else if (phoneState.app === 'map') {
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Định vị</span><span></span></div>' +
          '<div class="phone-app-body">' +
          '<div class="phone-map-canvas"><span class="phone-map-road phone-map-road--h"></span><span class="phone-map-road phone-map-road--v"></span><span class="phone-map-pin"></span></div>' +
          '<div class="phone-list-card">' +
          '<strong style="font-size:13.5px;">' + escapeHtml(c.name) + ' đang ở gần đây</strong>' +
          '<div class="phone-muted">Quận 1, TP.HCM · Khu phố sách</div>' +
          '<div style="font-size:12px;color:#374151;margin-top:4px;font-variant-numeric:tabular-nums;">Tọa độ: 10.7769° N, 106.7009° E</div>' +
          '</div></div>';
      } else if (phoneState.app === 'wallet') {
        var u = state.currentUser || {};
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Ví tiền</span><span></span></div>' +
          '<div class="phone-app-body">' +
          '<div class="phone-bank-card">' +
          '<div class="phone-row-between"><span style="font-size:12px;opacity:.8;">Sublime Pay</span><span style="font-size:11px;opacity:.8;">' + escapeHtml(TIER_LABEL[u.tier || 'user'] || 'Member') + '</span></div>' +
          '<div class="phone-bank-balance">' + formatNumber(u.coins || 0) + ' Xu</div>' +
          '<div class="phone-row-between" style="font-size:12.5px;opacity:.9;"><span>' + formatNumber(u.gems || 0) + ' Kim cương</span><span>•••• 4829</span></div>' +
          '</div>' +
          '<div class="phone-list-card"><strong style="font-size:13px;">Chủ ví</strong><div class="phone-muted">' + escapeHtml(c.name) + ' · Đã liên kết tài khoản Sublime</div></div>' +
          '</div>';
      } else if (phoneState.app === 'shop') {
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Shopper</span><span class="phone-muted">Giỏ: ' + phoneState.cartCount + '</span></div>' +
          '<div class="phone-app-body">' +
          shopItems.map(function (it) {
            var ordered = Boolean(phoneState.orderedIds[it.id]);
            return (
              '<div class="phone-shop-item">' +
              '<div style="min-width:0;"><strong style="font-size:12.5px;display:block;">' + escapeHtml(it.name) + '</strong>' +
              '<span class="phone-muted">' + escapeHtml(it.price) + ' · ' + escapeHtml(ordered ? 'Đã đặt' : it.status) + '</span></div>' +
              '<button type="button" class="phone-mini-btn ' + (ordered ? '' : 'phone-mini-btn--primary') + '" data-phone-shop-buy="' + it.id + '"' + (ordered ? ' disabled' : '') + '>' + (ordered ? 'Đã mua' : 'Đặt mua') + '</button>' +
              '</div>'
            );
          }).join('') +
          '</div>';
      } else if (phoneState.app === 'cal') {
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Lịch hẹn</span><span></span></div>' +
          '<div class="phone-app-body">' +
          (data.events || []).map(function (ev) {
            return '<div class="phone-list-card"><strong style="font-size:13px;">' + escapeHtml(ev.title || ev) + '</strong><div class="phone-muted">Lịch nhắc nhở cá nhân</div></div>';
          }).join('') +
          '</div>';
      } else if (phoneState.app === 'diary') {
        var de = data.diaryEntry || { title: 'Nhật ký hôm nay', content: 'Một ngày bình yên.' };
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Nhật ký</span><span></span></div>' +
          '<div class="phone-app-body"><div class="phone-diary-paper"><strong style="font-size:14px;display:block;margin-bottom:8px;">' + escapeHtml(de.title) + '</strong><div>' + escapeHtml(de.content) + '</div></div></div>';
      } else if (phoneState.app === 'web') {
        bodyHtml =
          '<div class="phone-app-header"><button type="button" class="phone-app-back" data-phone-app="home">&lsaquo; Trang chủ</button><span class="phone-app-title">Trình duyệt</span><span></span></div>' +
          '<div class="phone-app-body"><div class="phone-muted">Lịch sử tìm kiếm gần đây</div>' +
          (data.searches || []).map(function (q) {
            return '<div class="phone-search-row"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg><span>' + escapeHtml(q) + '</span></div>';
          }).join('') +
          '</div>';
      }

      box.innerHTML =
        '<div class="' + screenCls + '">' +
        statusBarHtml() +
        '<div class="phone-viewport">' + bodyHtml + '</div>' +
        homeBarHtml() +
        '</div>';

      box.querySelectorAll('[data-phone-app]').forEach(function (btn) {
        btn.onclick = function () {
          clearPhoneTimers();
          phoneState.app = btn.getAttribute('data-phone-app') || 'home';
          phoneState.threadIdx = -1;
          renderPhone();
        };
      });
      box.querySelectorAll('[data-phone-thread]').forEach(function (btn) {
        btn.onclick = function () {
          phoneState.threadIdx = Number(btn.getAttribute('data-phone-thread'));
          renderPhone();
        };
      });
      box.querySelectorAll('[data-phone-key]').forEach(function (btn) {
        btn.onclick = function () {
          if (phoneState.dialNumber.length < 15) {
            phoneState.dialNumber += btn.getAttribute('data-phone-key');
            renderPhone();
          }
        };
      });
      var backKeyBtn = box.querySelector('[data-phone-backspace]');
      if (backKeyBtn) {
        backKeyBtn.onclick = function () {
          phoneState.dialNumber = phoneState.dialNumber.slice(0, -1);
          renderPhone();
        };
      }
      box.querySelectorAll('[data-phone-dial-num]').forEach(function (btn) {
        btn.onclick = function () {
          clearPhoneTimers();
          phoneState.callingTarget = {
            name: btn.getAttribute('data-phone-dial-name') || c.name,
            phone: btn.getAttribute('data-phone-dial-num') || ''
          };
          phoneState.callSec = 0;
          phoneState.app = 'calling';
          renderPhone();
          _phoneCallTimer = setInterval(function () {
            phoneState.callSec += 1;
            var el = document.getElementById('phone-call-timer');
            if (!el) {
              clearPhoneTimers();
              return;
            }
            el.textContent = formatCallTime(phoneState.callSec);
          }, 1000);
        };
      });
      var endCallBtn = box.querySelector('[data-phone-end-call]');
      if (endCallBtn) {
        endCallBtn.onclick = function () {
          clearPhoneTimers();
          phoneState.app = 'call';
          renderPhone();
        };
      }
      box.querySelectorAll('[data-phone-shop-buy]').forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute('data-phone-shop-buy');
          phoneState.orderedIds[id] = true;
          phoneState.cartCount = Math.max(0, phoneState.cartCount - 1);
          toast('Đã mô phỏng đặt hàng trên Shopper của ' + c.name + '.', 'success');
          renderPhone();
        };
      });
    }

    renderPhone();
  }

  function openCharacterDiary() {
    var currentHour = new Date().getHours();
    var c = getChar(state.activeCharId) || state.characters[0];
    if (!c) return;
    if (currentHour < 12) {
      openGenericModal(
        'Nhật ký tin nhắn 24h · ' + c.name,
        '<div class="stack-sm"><div class="card-soft"><strong>Chưa đến 12:00 trưa!</strong><p class="page-sub no-margin">Nhật ký tổng hợp tin nhắn trong 24 giờ qua của ' + escapeHtml(c.name) + ' sẽ được tự động tổng hợp và mở khóa lúc <strong>12:00 trưa</strong> hàng ngày.</p></div></div>',
        '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đã hiểu</button>'
      );
      return;
    }
    var aff = getAffectionInfo(c.id);
    var entries = state.diaries[c.id] || [];
    var milestoneHtml =
      '<div class="card-soft stack-sm">' +
      '<div class="row-between"><strong>Thiện cảm: ' + escapeHtml(aff.stage) + '</strong><span class="meta-line tabular">' + aff.score + ' / 500</span></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, Math.round((aff.score / 500) * 100)) + '%;"></div></div>' +
      '<div class="text-xs text-muted">' +
      (aff.score >= 200
        ? '✓ Đã mở khóa Nhật ký tâm sự: "' + escapeHtml(c.name) + ' trân trọng từng khoảnh khắc trò chuyện riêng tư cùng bạn."'
        : 'Đạt 200/500 thiện cảm để mở khóa trang Nhật ký tâm sự bí mật.') +
      '</div></div>';

    openGenericModal(
      'Nhật ký kỷ niệm với ' + c.name,
      '<div class="stack-sm">' +
      milestoneHtml +
      '<textarea id="diary-new-text" class="textarea" placeholder="Ghi lại khoảnh khắc đáng nhớ..."></textarea>' +
      '<button type="button" id="diary-add-btn" class="btn btn-primary btn-sm self-end">Lưu kỷ niệm</button>' +
      (entries.length
        ? entries.map(function (e) {
            return (
              '<div class="card-soft stack-sm">' +
              '<div class="row-between"><strong>' + escapeHtml(e.date) + '</strong>' +
              '<button type="button" class="btn btn-ghost btn-sm btn-del-subtle" data-del-diary="' + escapeHtml(e.id) + '">Xóa</button></div>' +
              '<div class="text-sm">' + escapeHtml(e.text) + '</div></div>'
            );
          }).join('')
        : '<div class="empty-state">Chưa có ghi chép nhật ký nào cho nhân vật này.</div>') +
      '</div>'
    );
    document.getElementById('diary-add-btn').onclick = function () {
      var val = document.getElementById('diary-new-text').value.trim();
      if (!val) return;
      if (!state.diaries[c.id]) state.diaries[c.id] = [];
      state.diaries[c.id].unshift({ id: uid('dy'), date: new Date().toLocaleDateString('vi-VN'), text: val });
      persistAll();
      toast('Đã lưu vào nhật ký kỷ niệm!', 'success');
      openCharacterDiary();
    };
  }

  function openGiftModal() {
    var c = getChar(state.activeCharId) || state.characters[0];
    if (!c) return;
    var gifts = [
      { id: 'tea', name: 'Trà hoa nhài ấm', cost: 20, currency: 'coins', aff: 12 },
      { id: 'flower', name: 'Bó hoa xanh', cost: 60, currency: 'coins', aff: 25 },
      { id: 'star', name: 'Ngôi sao thủy tinh', cost: 15, currency: 'gems', aff: 50 }
    ];
    openGenericModal(
      'Tặng quà cho ' + c.name,
      '<div class="stack-sm">' +
      gifts.map(function (g) {
        return (
          '<div class="card-soft row-between"><div><strong>' + escapeHtml(g.name) + '</strong>' +
          '<div class="meta-line">+' + g.aff + ' thiện cảm · Giá ' + g.cost + ' ' + (g.currency === 'gems' ? 'Kim cương' : 'Xu') + '</div></div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-send-gift="' + g.id + '">Tặng</button></div>'
        );
      }).join('') +
      '</div>'
    );
    document.querySelectorAll('[data-send-gift]').forEach(function (btn) {
      btn.onclick = async function () {
        if (isOffline()) {
          toast('Đang ngoại tuyến. Tặng quà bằng Xu / Kim cương cần kết nối mạng.', 'error');
          return;
        }
        var g = gifts.find(function (item) { return item.id === btn.getAttribute('data-send-gift'); });
        if (!g) return;
        if (isHttpOrigin()) {
          if (!requireServerWalletSession('tặng quà nhân vật')) return;
          try {
            var res = await apiFetch('/api/wallet/send-gift', {
              method: 'POST',
              body: JSON.stringify({ giftId: g.id })
            });
            if (res && res.user) {
              applyServerUser(res.user);
              bumpAffection(c.id, g.aff);
              addTransaction(g.currency, 'spend', -g.cost, 'Tặng ' + g.name + ' cho ' + c.name);
              persistAll();
              closeModal('generic-modal');
              playUiSound('reward');
              sendChatMessage('*Gửi tặng ' + c.name + ' món quà: ' + g.name + '*');
            }
          } catch (err) {
            toast((err && err.message) || 'Không thể gửi quà lúc này.', 'error');
          }
          return;
        }
        if ((state.currentUser[g.currency] || 0) < g.cost) {
          toast('Không đủ ' + (g.currency === 'gems' ? 'Kim cương' : 'Xu') + '.', 'error');
          return;
        }
        state.currentUser[g.currency] -= g.cost;
        bumpAffection(c.id, g.aff);
        addTransaction(g.currency, 'spend', -g.cost, 'Tặng ' + g.name + ' cho ' + c.name);
        persistAll();
        closeModal('generic-modal');
        playUiSound('reward');
        sendChatMessage('*Gửi tặng ' + c.name + ' món quà: ' + g.name + '*');
      };
    });
  }

  // --- Auth Handlers ---
  function setAuthStatus(message, isSuccess) {
    var el = document.getElementById('auth-status-banner');
    if (!el) return;
    if (!message) {
      el.textContent = '';
      el.classList.add('hidden');
      el.classList.remove('is-success');
      return;
    }
    el.textContent = String(message);
    el.classList.toggle('is-success', Boolean(isSuccess));
    el.classList.remove('hidden');
  }

  function clearAuthStatus() {
    setAuthStatus('', false);
    var tabRow = document.getElementById('auth-open-tab-row');
    if (tabRow) tabRow.classList.add('hidden');
  }

  function showAuthFail(message, displayMessage) {
    setAuthStatus(displayMessage || message, false);
    toast(message, 'error');
  }

  function showOpenTabHelperIfIframe() {
    var tabRow = document.getElementById('auth-open-tab-row');
    var tabLink = document.getElementById('auth-open-tab-link');
    if (!tabRow || !tabLink) return;
    var inIframe = false;
    try {
      inIframe = typeof window !== 'undefined' && window.self !== window.top;
    } catch (_e) {
      inIframe = true;
    }
    if (inIframe && typeof location !== 'undefined' && /^https?:$/i.test(location.protocol)) {
      tabLink.setAttribute('href', location.href);
      tabRow.classList.remove('hidden');
    } else {
      tabRow.classList.add('hidden');
    }
  }

  function resetAuthPasswordVisibility() {
    var modal = document.getElementById('auth-modal');
    if (!modal) return;
    modal.querySelectorAll('[data-toggle-pw]').forEach(function (btn) {
      var targetId = btn.getAttribute('data-toggle-pw');
      var inp = targetId ? document.getElementById(targetId) : null;
      if (inp) inp.type = 'password';
      btn.classList.remove('is-visible');
      btn.setAttribute('aria-label', 'Hiện mật khẩu');
    });
  }

  function updatePasswordPairHint(pwId, confirmId, hintId) {
    var pwEl = document.getElementById(pwId);
    var cfEl = document.getElementById(confirmId);
    var hintEl = document.getElementById(hintId);
    if (!pwEl || !cfEl || !hintEl) return;
    var pw = pwEl.value || '';
    var cf = cfEl.value || '';
    hintEl.classList.remove('is-error', 'is-ok', 'hidden');
    if (!pw && !cf) {
      hintEl.textContent = '';
      hintEl.classList.add('hidden');
      return;
    }
    if (pw.length < 6) {
      hintEl.textContent = 'Mật khẩu cần tối thiểu 6 ký tự (hiện có ' + pw.length + ').';
      hintEl.classList.add('is-error');
      return;
    }
    if (cf && pw !== cf) {
      hintEl.textContent = 'Mật khẩu xác nhận chưa khớp.';
      hintEl.classList.add('is-error');
      return;
    }
    if (cf && pw === cf) {
      hintEl.textContent = 'Mật khẩu hợp lệ và đã khớp.';
      hintEl.classList.add('is-ok');
      return;
    }
    hintEl.textContent = '';
    hintEl.classList.add('hidden');
  }

  function getDeviceOtpProof(email) {
    var key = String(email || '').trim().toLowerCase();
    if (!key) return '';
    var map = readObjectJson(STORAGE_KEYS.deviceOtpProofs, {});
    return typeof map[key] === 'string' ? map[key] : '';
  }

  function saveDeviceOtpProof(email, proof) {
    var key = String(email || '').trim().toLowerCase();
    if (!key || typeof proof !== 'string' || !proof) return;
    var map = readObjectJson(STORAGE_KEYS.deviceOtpProofs, {});
    map[key] = proof;
    writeJson(STORAGE_KEYS.deviceOtpProofs, map);
  }

  function renderBotOtpNotice(boxEl, otpInputEl, res, defaultEmailMsg) {
    if (!boxEl) return;
    while (boxEl.firstChild) boxEl.removeChild(boxEl.firstChild);
    if (res && res.deliveryChannel === 'bot_inbox' && res.botOtp) {
      var head = document.createElement('div');
      head.className = 'auth-bot-otp-head';
      var titleEl = document.createElement('strong');
      titleEl.textContent = (res.botName || 'Bot OTP 24/24') + ' · Mã xác thực:';
      var codeEl = document.createElement('span');
      codeEl.className = 'auth-bot-otp-code';
      codeEl.textContent = String(res.botOtp);
      head.appendChild(titleEl);
      head.appendChild(codeEl);

      var noteEl = document.createElement('span');
      noteEl.className = 'auth-hint';
      noteEl.textContent = 'Đã tự động điền mã OTP vào ô bên dưới (hiệu lực ' + Math.round((Number(res.expiresInSec) || 300) / 60) + ' phút).';

      boxEl.appendChild(head);
      boxEl.appendChild(noteEl);
      boxEl.classList.remove('hidden');
      if (otpInputEl) otpInputEl.value = String(res.botOtp);
      return;
    }
    var msgEl = document.createElement('span');
    msgEl.textContent = (res && res.message) || defaultEmailMsg || 'Mã OTP đã được gửi tới email của bạn.';
    boxEl.appendChild(msgEl);
    boxEl.classList.remove('hidden');
  }

  function setLoginMode(mode) {
    var nextMode = mode === 'otp' ? 'otp' : 'password';
    state.loginMode = nextMode;
    clearAuthStatus();
    document.querySelectorAll('#auth-login-form [data-login-mode]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-login-mode') === nextMode);
    });
    var pwGroup = document.getElementById('login-pw-group');
    var otpGroup = document.getElementById('login-otp-group');
    var pwInput = document.getElementById('login-password');
    var otpInput = document.getElementById('login-otp');
    var submitBtn = document.getElementById('login-submit-btn');
    if (pwGroup) pwGroup.classList.toggle('hidden', nextMode !== 'password');
    if (otpGroup) otpGroup.classList.toggle('hidden', nextMode !== 'otp');
    if (pwInput) pwInput.required = nextMode === 'password';
    if (otpInput) otpInput.required = nextMode === 'otp';
    if (submitBtn) {
      submitBtn.removeAttribute('data-idle-html');
      submitBtn.textContent = nextMode === 'otp' ? 'Đăng nhập bằng OTP' : 'Đăng nhập';
    }
  }

  function switchAuthTab(tab) {
    var prevLoginEmail = (document.getElementById('login-email') || {}).value || '';
    var prevRegEmail = (document.getElementById('reg-email') || {}).value || '';
    var prevResetEmail = (document.getElementById('reset-email') || {}).value || '';
    var sharedEmail = (prevLoginEmail || prevRegEmail || prevResetEmail).trim();
    state.authTab = tab;
    clearAuthStatus();
    resetAuthPasswordVisibility();
    var tabMeta = {
      login: {
        title: 'Chào mừng trở lại',
        subtitle: 'Đăng nhập bằng mật khẩu, mã OTP 6 số hoặc Google / Facebook.'
      },
      register: {
        title: 'Tạo tài khoản mới',
        subtitle: 'Xác minh email bằng mã OTP 6 số chỉ trong vài giây.'
      },
      reset: {
        title: 'Khôi phục mật khẩu',
        subtitle: 'Nhận mã OTP qua email hoặc Bot 24/24 để đặt lại mật khẩu an toàn.'
      }
    };
    var meta = tabMeta[tab] || tabMeta.login;
    var titleEl = document.getElementById('auth-modal-title');
    var subEl = document.getElementById('auth-modal-subtitle');
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.subtitle;
    document.querySelectorAll('[data-auth-tab]').forEach(function (b) {
      var active = b.getAttribute('data-auth-tab') === tab;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.getElementById('auth-login-form').classList.toggle('hidden', tab !== 'login');
    document.getElementById('auth-register-form').classList.toggle('hidden', tab !== 'register');
    document.getElementById('auth-reset-form').classList.toggle('hidden', tab !== 'reset');
    if (tab === 'login') setLoginMode(state.loginMode || 'password');
    if (sharedEmail) {
      if (tab === 'login' && !prevLoginEmail) document.getElementById('login-email').value = sharedEmail;
      if (tab === 'register' && !prevRegEmail) document.getElementById('reg-email').value = sharedEmail;
      if (tab === 'reset' && !prevResetEmail) document.getElementById('reset-email').value = sharedEmail;
    }
  }

  var sublimeFirebaseCache = null;
  var socialAuthInFlight = false;

  function setAuthBtnBusy(btnEl, busy, busyLabel) {
    if (!btnEl) return;
    if (busy) {
      if (!btnEl.getAttribute('data-idle-html')) {
        btnEl.setAttribute('data-idle-html', btnEl.innerHTML);
      }
      btnEl.disabled = true;
      btnEl.textContent = busyLabel || 'Đang xử lý...';
    } else {
      btnEl.disabled = false;
      var idleHtml = btnEl.getAttribute('data-idle-html');
      if (idleHtml) btnEl.innerHTML = idleHtml;
    }
  }

  async function getSublimeFirebaseClient() {
    if (sublimeFirebaseCache) return sublimeFirebaseCache;
    var cfg = await apiFetch('/api/auth/firebase-config');
    var fbAppMod = await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js');
    var fbAuthMod = await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js');
    var app = fbAppMod.getApps().length ? fbAppMod.getApps()[0] : fbAppMod.initializeApp(cfg);
    var auth = fbAuthMod.getAuth(app);
    window.__sublimeFirebaseSignOut = function () { return fbAuthMod.signOut(auth); };
    sublimeFirebaseCache = { cfg: cfg, app: app, auth: auth, fbAuthMod: fbAuthMod };
    return sublimeFirebaseCache;
  }

  function handleSocialAuthError(err, providerLabel, consoleHint) {
    var code = (err && err.code) || '';
    var host = typeof location !== 'undefined' && location.hostname ? location.hostname : '';
    var msg = '';
    if (code === 'auth/popup-blocked') {
      msg = 'Trình duyệt đang chặn cửa sổ bật lên của ' + providerLabel + '. Hãy cho phép popup, mở bằng Chrome ngoài, hoặc dùng Đăng ký OTP / Email.';
    } else if (code === 'auth/unauthorized-domain') {
      msg = 'Tên miền "' + host + '" chưa được thêm vào Firebase Console → Authentication → Settings → Authorized domains.';
    } else if (code === 'auth/operation-not-allowed') {
      msg = 'Chưa bật nhà cung cấp ' + providerLabel + ' trong Firebase Console → Authentication → Sign-in method' + (consoleHint ? ' (' + consoleHint + ').' : '.');
    } else if (code === 'auth/popup-closed-by-user') {
      msg = 'Bạn đã đóng cửa sổ đăng nhập ' + providerLabel + '.';
    } else if (code === 'auth/cancelled-popup-request') {
      msg = 'Cửa sổ đăng nhập trước đó đang mở hoặc đã bị hủy. Vui lòng thử lại.';
    } else if (code === 'auth/account-exists-with-different-credential') {
      msg = 'Email này đã được liên kết với phương thức đăng nhập khác (Google / Facebook / Email). Hãy đăng nhập bằng phương thức ban đầu.';
    } else if (code === 'auth/network-request-failed') {
      msg = 'Không thể kết nối tới dịch vụ xác thực ' + providerLabel + '. Vui lòng kiểm tra kết nối mạng.';
    } else if (code === 'auth/too-many-requests') {
      msg = 'Bạn thử đăng nhập quá nhiều lần. Vui lòng chờ một lát rồi thử lại.';
    } else if (err && err.status === 404 && !(err.data && err.data.error)) {
      msg = 'Máy chủ chưa có cấu hình Firebase Web (/api/auth/firebase-config). Hãy kiểm tra file firebase-applet-config.json.';
    } else {
      msg = (err && err.message) || 'Không thể đăng nhập bằng ' + providerLabel + ' lúc này. Vui lòng thử lại hoặc dùng Email & Mật khẩu.';
    }
    var displayMsg = code ? (msg + ' (' + code + ')') : msg;
    if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request' || code === 'auth/unauthorized-domain') {
      showOpenTabHelperIfIframe();
    }
    setAuthStatus(displayMsg, false);
    toast(msg, 'error');
  }

  async function runSocialLogin(providerKey) {
    var isFacebook = providerKey === 'facebook';
    var providerLabel = isFacebook ? 'Facebook' : 'Google';
    var endpoint = isFacebook ? '/api/auth/facebook' : '/api/auth/google';
    if (socialAuthInFlight) return;
    if (isOffline()) {
      var offMsg = 'Đang ngoại tuyến. Vui lòng kết nối mạng để đăng nhập ' + providerLabel + '.';
      setAuthStatus(offMsg, false);
      toast(offMsg, 'error');
      return;
    }
    if (!isHttpOrigin()) {
      var staticMsg = 'Đăng nhập ' + providerLabel + ' cần máy chủ Backend hoặc tên miền đã cấp quyền Firebase. Trên web tĩnh, hãy dùng Đăng ký OTP / Đăng nhập Email hoặc kết nối URL máy chủ.';
      setAuthStatus(staticMsg, false);
      toast(staticMsg, 'error');
      return;
    }
    clearAuthStatus();
    var gBtn = document.getElementById('auth-google-btn');
    var fBtn = document.getElementById('auth-facebook-btn');
    socialAuthInFlight = true;
    setAuthBtnBusy(isFacebook ? fBtn : gBtn, true, 'Đang mở ' + providerLabel + '...');
    if (isFacebook ? gBtn : fBtn) (isFacebook ? gBtn : fBtn).disabled = true;
    try {
      var client = await getSublimeFirebaseClient();
      var fbAuthMod = client.fbAuthMod;
      var provider = isFacebook
        ? new fbAuthMod.FacebookAuthProvider()
        : new fbAuthMod.GoogleAuthProvider();
      if (isFacebook) {
        provider.addScope('email');
      } else {
        provider.setCustomParameters({ prompt: 'select_account' });
      }
      var cred = await fbAuthMod.signInWithPopup(client.auth, provider);
      var idToken = await cred.user.getIdToken();
      var authRes = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken: idToken,
          displayName: cred.user.displayName || '',
          avatarUrl: cred.user.photoURL || ''
        })
      });
      if (authRes && authRes.token) {
        setAuthToken(authRes.token);
      }
      if (authRes && authRes.user) {
        applyServerUser(authRes.user);
      }
      clearAuthStatus();
      closeModal('auth-modal');
      toast('Đăng nhập ' + providerLabel + ' thành công!', 'success');
      renderAll();
    } catch (err) {
      handleSocialAuthError(
        err,
        providerLabel,
        isFacebook ? 'cần App ID & App Secret từ Meta Developer' : ''
      );
    } finally {
      socialAuthInFlight = false;
      setAuthBtnBusy(gBtn, false);
      setAuthBtnBusy(fBtn, false);
    }
  }

  function handleGoogleLogin() {
    return runSocialLogin('google');
  }

  function handleFacebookLogin() {
    return runSocialLogin('facebook');
  }

  // --- Excel & CSV Export ---
  function exportExcelReport() {
    function escXml(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    }
    function buildSheet(name, rows) {
      var keys = rows.length ? Object.keys(rows[0]) : ['Thông báo'];
      var dataRows = rows.length ? rows : [{ 'Thông báo': 'Chưa có dữ liệu' }];
      var head = '<Row>' + keys.map(function (k) { return '<Cell><Data ss:Type="String">' + escXml(k) + '</Data></Cell>'; }).join('') + '</Row>';
      var body = dataRows.map(function (row) {
        return '<Row>' + keys.map(function (k) {
          var v = row[k];
          if (typeof v === 'number' && Number.isFinite(v)) return '<Cell><Data ss:Type="Number">' + v + '</Data></Cell>';
          return '<Cell><Data ss:Type="String">' + escXml(escapeFormulaValue(v)) + '</Data></Cell>';
        }).join('') + '</Row>';
      }).join('');
      return '<Worksheet ss:Name="' + escXml(name) + '"><Table>' + head + body + '</Table></Worksheet>';
    }

    var userRows = state.users.map(function (u) {
      return {
        UID: u.uid,
        Ten: u.displayName,
        Email: u.email,
        VaiTro: STAFF_LABEL[u.staffRole || 'none'] || 'Thành viên',
        Hang: TIER_LABEL[u.tier || 'user'] || 'User',
        CapDo: u.level || 1,
        KimCuong: u.gems || 0,
        Xu: u.coins || 0,
        TrangThai: u.isBanned ? 'Bị khóa' : 'Hoạt động'
      };
    });
    var charRows = state.characters.map(function (c) {
      return {
        ID: c.id,
        Ten: c.name,
        TacGia: c.authorName,
        TheLoai: c.category,
        Loai: c.type,
        LuotChat: c.chatCount || 0,
        LuotThich: c.likeCount || 0
      };
    });

    var xml =
      '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
      buildSheet('Nguoi dung', userRows) + buildSheet('Nhan vat', charRows) + '</Workbook>';
    var blob = new Blob(['\uFEFF', xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    downloadBlobFile(blob, 'Sublime-Bao-Cao-' + new Date().toISOString().slice(0, 10) + '.xls');
    toast('Đã xuất báo cáo Excel (.xls).', 'success');
  }

  function exportUsersCsv() {
    var q = function (v) { return '"' + escapeFormulaValue(v).replace(/"/g, '""') + '"'; };
    var lines = ['UID,Ten,Email,VaiTro,Hang,CapDo,KimCuong,Xu,TrangThai'].concat(
      state.users.map(function (u) {
        return [q(u.uid), q(u.displayName), q(u.email), q(u.staffRole), q(u.tier), q(u.level), q(u.gems), q(u.coins), q(u.isBanned ? 'banned' : 'active')].join(',');
      })
    );
    var blob = new Blob(['\uFEFF', lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    downloadBlobFile(blob, 'sublime-users-' + new Date().toISOString().slice(0, 10) + '.csv');
    toast('Đã xuất tệp CSV người dùng.', 'success');
  }

  // --- Server Hydration & Admin Sync ---
  async function syncServerSession() {
    updateConnectivityUi();
    renderSyncStatusBar();
    if (!isHttpOrigin() || isOffline()) {
      state.serverOnline = false;
      renderAll();
      return;
    }
    try {
      var modRes = await apiFetch('/api/chat-modules');
      if (modRes && Array.isArray(modRes.modules) && modRes.modules.length) {
        state.chatModules = modRes.modules;
        var def = modRes.modules.find(function (m) { return m.isDefault; }) || modRes.modules[0];
        if (def) state.activeModuleId = def.id;
      }
      var evRes = await apiFetch('/api/events').catch(function () { return null; });
      if (evRes && Array.isArray(evRes.events)) {
        state.events = evRes.events;
      }
      state.serverOnline = true;
    } catch (_e) {
      state.serverOnline = false;
    }

    if (state.authToken) {
      try {
        var meRes = await apiFetch('/api/auth/me');
        if (meRes && meRes.user) {
          applyServerUser(meRes.user);
        }
        if (isSyncableServerSession()) {
          await flushSyncQueue();
          var syncStateRes = await apiFetch('/api/sync/state').catch(function () { return null; });
          if (syncStateRes) {
            if (Array.isArray(syncStateRes.characters)) {
              syncStateRes.characters.forEach(function (srvChar) {
                if (!srvChar || !srvChar.id) return;
                if (hasPendingOrConflictEntity('character', srvChar.id)) return;
                var idx = state.characters.findIndex(function (c) { return c.id === srvChar.id; });
                if (idx !== -1) {
                  state.characters[idx] = Object.assign({}, state.characters[idx], srvChar);
                } else {
                  state.characters.unshift(srvChar);
                }
              });
            }
            if (Array.isArray(syncStateRes.messages)) {
              syncStateRes.messages.forEach(function (sm) {
                if (!sm || !sm.threadId || !sm.id) return;
                var targetArr = sm.threadType === 'group' ? state.groups : state.dms;
                var thread = targetArr.find(function (t) { return t.id === sm.threadId; });
                if (!thread) {
                  if (sm.threadType === 'group') {
                    thread = { id: sm.threadId, name: sm.threadName || 'Nhóm chat', members: [state.currentUser.displayName], messages: [] };
                  } else {
                    thread = { id: sm.threadId, peerName: sm.threadName || 'Thành viên', peerRole: 'none', messages: [] };
                  }
                  targetArr.push(thread);
                }
                if (!Array.isArray(thread.messages)) thread.messages = [];
                if (!thread.messages.some(function (m) { return m && m.id === sm.id; })) {
                  thread.messages.push({ id: sm.id, sender: sm.sender, text: sm.text, time: sm.time || '', syncStatus: 'synced' });
                }
              });
            }
            persistAll();
          }
        }
      } catch (err) {
        if (err && err.status === 401 && !state.currentUser.isGuest) {
          clearPrivateDeviceDataOnLogout();
          toast('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.', 'error');
        }
      }
    }
    renderAll();
  }

  async function syncAdminDataFromServer() {
    if (isOffline()) {
      toast('Trang Quản trị (Admin) cần kết nối mạng.', 'error');
      return;
    }
    if (!isHttpOrigin() || !state.authToken || !isAdminCaller()) {
      toast('Cần đăng nhập tài khoản quản trị qua máy chủ để đồng bộ.', 'error');
      return;
    }
    try {
      var uRes = await apiFetch('/api/admin/users');
      if (uRes && Array.isArray(uRes.users)) {
        var byKey = new Map();
        state.users.forEach(function (u) { byKey.set(u.email.toLowerCase(), u); });
        uRes.users.forEach(function (u) { byKey.set(u.email.toLowerCase(), Object.assign({}, byKey.get(u.email.toLowerCase()) || {}, u)); });
        state.users = Array.from(byKey.values());
        persistAll();
      }
      var bRes = await apiFetch('/api/admin/bots');
      if (bRes && Array.isArray(bRes.bots)) {
        state.adminBots = bRes.bots;
        state.adminOtpLogs = bRes.logs || [];
      }
      var kRes = await apiFetch('/api/admin/api-keys');
      if (kRes && Array.isArray(kRes.keys)) state.adminApiKeys = kRes.keys;
      var mRes = await apiFetch('/api/admin/chat-modules');
      if (mRes && Array.isArray(mRes.modules)) {
        state.adminChatModules = mRes.modules;
        state.chatModules = mRes.modules;
      }
      var vRes = await apiFetch('/api/admin/vip-orders');
      if (vRes && Array.isArray(vRes.orders)) {
        state.adminVipOrders = vRes.orders;
        state.adminVipPaymentConfigured = Boolean(vRes.paymentConfigured);
      }
      var gcRes = await apiFetch('/api/admin/gift-codes').catch(function () { return null; });
      if (gcRes && Array.isArray(gcRes.giftCodes)) {
        state.giftCodes = gcRes.giftCodes;
      }
      var evRes = await apiFetch('/api/events').catch(function () { return null; });
      if (evRes && Array.isArray(evRes.events)) {
        state.events = evRes.events;
      }

      toast('Đã đồng bộ dữ liệu quản trị từ máy chủ.', 'success');
      renderAdmin();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function openNewDmModal() {
    openGenericModal(
      'Nhắn tin trực tiếp với thành viên',
      '<div class="field"><label for="new-dm-name">Tên thành viên</label><input id="new-dm-name" class="input" placeholder="Ví dụ: Phạm Thanh Ngân" autocomplete="off" /></div>',
      '<button type="button" class="btn btn-primary btn-sm" id="create-dm-confirm">Tạo hội thoại</button>'
    );
    var dmNameInput = document.getElementById('new-dm-name');
    var createDm = function () {
      var name = dmNameInput.value.trim();
      if (!name) {
        toast('Vui lòng nhập tên thành viên.', 'error');
        dmNameInput.focus();
        return;
      }
      var dm = { id: uid('dm'), peerName: name, peerRole: 'none', unread: 0, updatedAt: 'Vừa xong', messages: [] };
      state.dms.unshift(dm);
      state.activeDmId = dm.id;
      state.msgTab = 'dms';
      state.mobileThreadOpen = true;
      persistAll();
      closeModal('generic-modal');
      renderTopAndSidebar();
      renderMessages();
      if (window.innerWidth < 960) window.scrollTo({ top: 0, behavior: 'auto' });
    };
    document.getElementById('create-dm-confirm').onclick = createDm;
    if (dmNameInput) {
      dmNameInput.focus();
      dmNameInput.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); createDm(); } };
    }
  }

  function openNewGroupModal() {
    openGenericModal(
      'Tạo nhóm chat cộng đồng',
      '<div class="stack-sm"><div class="field"><label for="new-grp-name">Tên nhóm</label><input id="new-grp-name" class="input" placeholder="Ví dụ: Nhóm viết truyện Sci-Fi" autocomplete="off" /></div>' +
      '<div class="field"><label for="new-grp-desc">Mô tả</label><input id="new-grp-desc" class="input" placeholder="Chủ đề thảo luận..." autocomplete="off" /></div></div>',
      '<button type="button" class="btn btn-primary btn-sm" id="create-grp-confirm">Tạo nhóm</button>'
    );
    var grpNameInput = document.getElementById('new-grp-name');
    var grpDescInput = document.getElementById('new-grp-desc');
    var createGrp = function () {
      var name = grpNameInput.value.trim();
      if (!name) {
        toast('Vui lòng nhập tên nhóm.', 'error');
        grpNameInput.focus();
        return;
      }
      var grp = {
        id: uid('grp'),
        name: name,
        description: grpDescInput.value.trim() || 'Nhóm cộng đồng Sublime',
        members: [state.currentUser.displayName],
        updatedAt: 'Vừa xong',
        messages: []
      };
      state.groups.unshift(grp);
      state.activeGroupId = grp.id;
      state.msgTab = 'groups';
      state.mobileThreadOpen = true;
      persistAll();
      closeModal('generic-modal');
      renderMessages();
      if (window.innerWidth < 960) window.scrollTo({ top: 0, behavior: 'auto' });
    };
    document.getElementById('create-grp-confirm').onclick = createGrp;
    if (grpNameInput) {
      grpNameInput.focus();
      grpNameInput.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); createGrp(); } };
    }
    if (grpDescInput) {
      grpDescInput.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); createGrp(); } };
    }
  }

  // --- Event Listeners ---
  function bindStaticEvents() {
    // Global image error graceful fallback (Zero-Broken-Image Policy)
    document.addEventListener('error', function (e) {
      var el = e.target;
      if (el && el.tagName === 'IMG') {
        var curSrc = el.getAttribute('src') || '';
        if (!el.getAttribute('data-asset-retried')) {
          var altMatch = curSrc.match(/^(?:\.\/|\/)?(public\/)?assets\/images\/([A-Za-z0-9._-]+)$/);
          if (altMatch) {
            el.setAttribute('data-asset-retried', '1');
            el.src = (altMatch[1] ? './assets/images/' : './public/assets/images/') + altMatch[2];
            return;
          }
        }
        var parent = el.parentElement;
        var fb = el.getAttribute('data-fallback');
        el.classList.add('hidden');
        if (parent && fb && !parent.querySelector('.img-fb-letter')) {
          var span = document.createElement('span');
          span.className = 'img-fb-letter';
          span.textContent = fb;
          parent.appendChild(span);
        }
      }
    }, true);

    // Close modal on backdrop click or Escape key
    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllPopovers();
        closeChatToolsDrawer();
        closeAllModals();
      }
    });

    // Search (with mobile expandable icon toggle)
    var topbarEl = document.querySelector('.topbar');
    var searchForm = document.getElementById('global-search-form');
    var searchInput = document.getElementById('global-search-input');
    var mobileSearchToggle = document.getElementById('mobile-search-toggle-btn');
    var mobileSearchClose = document.getElementById('mobile-search-close-btn');

    function syncSearchClearVisibility() {
      if (!searchForm || !searchInput) return;
      searchForm.classList.toggle('has-value', searchInput.value.trim().length > 0);
    }

    function setMobileSearchOpen(open) {
      if (!topbarEl) return;
      topbarEl.classList.toggle('is-search-open', Boolean(open));
      if (mobileSearchToggle) mobileSearchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      syncSearchClearVisibility();
      if (open && searchInput) {
        window.setTimeout(function () { searchInput.focus(); }, 20);
      }
    }

    syncSearchClearVisibility();

    if (mobileSearchToggle) {
      mobileSearchToggle.addEventListener('click', function () {
        setMobileSearchOpen(true);
      });
    }
    if (mobileSearchClose) {
      mobileSearchClose.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        syncSearchClearVisibility();
        state.searchQuery = '';
        state.pagination.exploreChars = 1;
        if (state.view === 'explore') renderExplore();
        if (window.innerWidth < 640 && topbarEl && topbarEl.classList.contains('is-search-open')) {
          setMobileSearchOpen(false);
          if (mobileSearchToggle) mobileSearchToggle.focus();
        } else if (searchInput) {
          searchInput.focus();
        }
      });
    }
    document.addEventListener('click', function (ev) {
      if (topbarEl && topbarEl.classList.contains('is-search-open') && !topbarEl.contains(ev.target)) {
        setMobileSearchOpen(false);
      }
    });
    if (searchForm && searchInput) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.searchQuery = searchInput.value;
        state.exploreTab = 'characters';
        state.pagination.exploreChars = 1;
        navigate('explore');
        if (window.innerWidth < 640) setMobileSearchOpen(false);
      });
      searchInput.addEventListener('input', function () {
        syncSearchClearVisibility();
        state.searchQuery = searchInput.value;
        state.pagination.exploreChars = 1;
        if (state.view === 'explore') renderExplore();
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && topbarEl && topbarEl.classList.contains('is-search-open')) {
          setMobileSearchOpen(false);
          if (mobileSearchToggle) mobileSearchToggle.focus();
        }
      });
    }

    // Theme & Sound toggles
    var themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var nextDark = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', nextDark);
        document.documentElement.style.colorScheme = nextDark ? 'dark' : 'light';
        localStorage.setItem(STORAGE_KEYS.theme, nextDark ? 'dark' : 'light');
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', nextDark ? '#10172f' : '#f3f4f7');
        renderTopAndSidebar();
        if (state.view === 'create' && state.createTab === 'html') updateHtmlSandboxPreview();
        if (state.view === 'character') renderCharacterDetail();
      });
    }

    var soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        state.soundMuted = !state.soundMuted;
        persistAll();
        renderTopAndSidebar();
        toast(state.soundMuted ? 'Đã tắt âm thanh giao diện.' : 'Đã bật âm thanh giao diện.');
      });
    }

    // Auth triggers
    ['topbar-auth-trigger', 'sidebar-auth-btn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', function () {
          if (!state.currentUser.isGuest && id === 'sidebar-auth-btn') {
            navigate('profile');
          } else {
            switchAuthTab('login');
            openModal('auth-modal');
          }
        });
      }
    });

    document.getElementById('topbar-wallet-btn').addEventListener('click', openLevelsModal);
    document.getElementById('home-open-levels-btn').addEventListener('click', openLevelsModal);
    document.getElementById('profile-claim-all-btn').addEventListener('click', function () { claimLevelRewards('all'); });
    document.getElementById('home-dismiss-ann-btn').addEventListener('click', function () {
      state.annDismissed = true;
      persistAll();
      renderHome();
    });
    document.getElementById('home-see-creators-btn').addEventListener('click', function () {
      state.exploreTab = 'creators';
      navigate('explore');
    });
    document.getElementById('checkin-claim-btn').addEventListener('click', claimDailyCheckin);
    document.getElementById('checkin-reset-btn').addEventListener('click', function () {
      openConfirmModal({
        title: 'Đặt lại chuỗi điểm danh?',
        message: 'Chuỗi 7 ngày hiện tại sẽ trở về Ngày 1.',
        confirmText: 'Đặt lại',
        danger: true,
        onConfirm: function () {
          state.checkin = { streak: 0, lastDate: '' };
          persistAll();
          toast('Đã đặt lại chuỗi điểm danh 7 ngày.', 'success');
          renderDailyCheckin();
        }
      });
    });
    var restoreEvBtnEl = document.getElementById('home-restore-events-btn');
    if (restoreEvBtnEl) {
      restoreEvBtnEl.addEventListener('click', function () {
        state.hiddenEvents = [];
        persistAll();
        renderHome();
      });
    }
    var manageEvBtnEl = document.getElementById('home-manage-events-btn');
    if (manageEvBtnEl) {
      manageEvBtnEl.addEventListener('click', function () {
        state.adminTab = 'events';
        navigate('admin');
      });
    }

    document.getElementById('topbar-notif-btn').addEventListener('click', function () {
      state.notifSubTab = 'notifications';
      navigate('notifications');
    });

    // Home & Explore controls
    document.getElementById('home-nsfw-toggle').addEventListener('click', function () {
      state.showNsfw = !state.showNsfw;
      persistAll();
      renderHome();
    });
    document.getElementById('explore-nsfw-btn').addEventListener('click', function () {
      state.showNsfw = !state.showNsfw;
      state.pagination.exploreChars = 1;
      persistAll();
      renderExplore();
    });
    document.getElementById('explore-clear-search-btn').addEventListener('click', function () {
      state.searchQuery = '';
      state.pagination.exploreChars = 1;
      if (searchInput) {
        searchInput.value = '';
        syncSearchClearVisibility();
      }
      renderExplore();
    });
    document.getElementById('explore-sort-select').addEventListener('change', function (e) {
      state.exploreSort = e.target.value;
      state.pagination.exploreChars = 1;
      renderExplore();
    });

    // Forum post
    document.getElementById('forum-post-btn').addEventListener('click', function () {
      var title = document.getElementById('forum-new-title').value.trim();
      var content = document.getElementById('forum-new-content').value.trim();
      var cat = document.getElementById('forum-new-cat').value;
      if (!title || !content) {
        toast('Vui lòng nhập đủ tiêu đề và nội dung bài viết.', 'error');
        return;
      }
      state.forumPosts.unshift({
        id: uid('fp'),
        authorName: state.currentUser.displayName,
        category: cat,
        title: title,
        content: content,
        likesCount: 1,
        createdAt: 'Vừa xong'
      });
      state.pagination.exploreForum = 1;
      document.getElementById('forum-new-title').value = '';
      document.getElementById('forum-new-content').value = '';
      persistAll();
      awardXp(20);
      toast('Đã đăng bài lên diễn đàn!', 'success');
      renderExplore();
    });

    // 1-Line Quick Character Builder
    async function runQuickCharacterBuild() {
      var promptInput = document.getElementById('create-quick-prompt');
      var btn = document.getElementById('create-quick-build-btn');
      var raw = promptInput ? promptInput.value.trim() : '';
      if (!raw) {
        toast('Vui lòng nhập 1 dòng ý tưởng nhân vật.', 'error');
        if (promptInput) promptInput.focus();
        return;
      }
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Đang tạo...';
      }
      var data = null;
      if (isHttpOrigin()) {
        try {
          var res = await apiFetch('/api/ai/quick-character', {
            method: 'POST',
            body: JSON.stringify({ prompt: raw })
          });
          data = res && res.character ? res.character : null;
        } catch (_err) {
          data = null;
        }
      }
      if (!data) {
        var shortTitle = raw.split(/[,.—-]/)[0].trim().slice(0, 48) || 'Nhân vật mới';
        data = {
          name: shortTitle.charAt(0).toUpperCase() + shortTitle.slice(1),
          category: 'Đời thường',
          shortDescription: raw,
          greeting: '*Ánh mắt khẽ sáng lên khi thấy bạn bước tới* "Chào bạn, cuối cùng cũng có người ghé qua. Hôm nay bạn muốn bắt đầu câu chuyện thế nào?"',
          personality: 'Tinh tế, sâu sắc, luôn lắng nghe và phản hồi tự nhiên theo bối cảnh: ' + raw,
          worldLore: 'Bối cảnh được dựng từ ý tưởng: ' + raw,
          tone: 'Ấm áp, cuốn hút',
          tags: ['Sáng tạo', 'Nhập vai']
        };
      }
      document.getElementById('create-name').value = data.name || '';
      document.getElementById('create-category').value = data.category || 'Đời thường';
      document.getElementById('create-short-desc').value = data.shortDescription || '';
      document.getElementById('create-greeting').value = data.greeting || '';
      document.getElementById('create-personality').value = data.personality || '';
      document.getElementById('create-lore').value = data.worldLore || '';
      document.getElementById('create-tone').value = data.tone || '';
      document.getElementById('create-tags').value = Array.isArray(data.tags) ? data.tags.join(', ') : '';
      document.getElementById('create-avatar-preview').textContent = firstLetter(data.name || 'S');
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Tạo nhanh bằng AI';
      }
      toast('Đã điền tự động toàn bộ hồ sơ nhân vật! Kiểm tra lại rồi nhấn Lưu.', 'success');
    }
    var quickBuildBtn = document.getElementById('create-quick-build-btn');
    var quickPromptEl = document.getElementById('create-quick-prompt');
    if (quickBuildBtn) quickBuildBtn.addEventListener('click', runQuickCharacterBuild);
    if (quickPromptEl) {
      quickPromptEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); runQuickCharacterBuild(); }
      });
    }

    // Create Standard & HTML Sandbox
    document.getElementById('create-cover-file').addEventListener('change', async function (e) {
      if (e.target.files && e.target.files[0]) {
        var dataUrl = await compressImageFile(e.target.files[0], 1200, 600);
        var img = document.getElementById('create-cover-img');
        img.src = dataUrl;
        img.classList.remove('hidden');
        document.getElementById('create-cover-url').value = dataUrl;
      }
    });
    document.getElementById('create-cover-url').addEventListener('change', function (e) {
      var u = getSafeImageUrl(e.target.value);
      var img = document.getElementById('create-cover-img');
      img.src = u || '';
      img.classList.toggle('hidden', !u);
    });
    document.getElementById('create-avatar-file').addEventListener('change', async function (e) {
      if (e.target.files && e.target.files[0]) {
        var dataUrl = await compressImageFile(e.target.files[0], 500, 500);
        document.getElementById('create-avatar-preview').innerHTML = '<img src="' + escapeHtml(dataUrl) + '" alt="Avatar" />';
        document.getElementById('create-avatar-url').value = dataUrl;
      }
    });
    document.getElementById('create-avatar-url').addEventListener('change', function (e) {
      var u = getSafeImageUrl(e.target.value);
      document.getElementById('create-avatar-preview').innerHTML = u
        ? '<img src="' + escapeHtml(u) + '" alt="Avatar" referrerpolicy="no-referrer" />'
        : escapeHtml(firstLetter(document.getElementById('create-name').value || 'S'));
    });

    document.getElementById('create-reset-btn').addEventListener('click', function () {
      state.editingCharId = null;
      ['create-name', 'create-short-desc', 'create-greeting', 'create-personality', 'create-lore', 'create-tags', 'create-tone', 'create-cover-url', 'create-avatar-url'].forEach(function (id) {
        document.getElementById(id).value = '';
      });
      document.getElementById('create-token-price').value = '0';
      document.getElementById('create-nsfw').checked = false;
      document.getElementById('create-vip').checked = false;
      document.getElementById('create-cover-img').classList.add('hidden');
      document.getElementById('create-avatar-preview').textContent = 'S';
    });

    document.getElementById('create-save-btn').addEventListener('click', function () {
      var name = document.getElementById('create-name').value.trim();
      var greeting = document.getElementById('create-greeting').value.trim();
      if (!name || !greeting) {
        toast('Vui lòng nhập Tên nhân vật và Lời chào đầu tiên.', 'error');
        return;
      }
      var tags = document.getElementById('create-tags').value.split(',').map(function (t) { return t.replace(/^#+/, '').trim(); }).filter(Boolean);
      var existingIdx = state.editingCharId ? state.characters.findIndex(function (c) { return c.id === state.editingCharId; }) : -1;
      var existingChar = existingIdx !== -1 ? state.characters[existingIdx] : null;
      var editableFields = {
        name: name,
        category: document.getElementById('create-category').value,
        shortDescription: document.getElementById('create-short-desc').value.trim() || greeting.slice(0, 140),
        greetings: [greeting],
        personality: document.getElementById('create-personality').value.trim(),
        worldLore: document.getElementById('create-lore').value.trim(),
        tags: tags,
        tone: document.getElementById('create-tone').value.trim(),
        visibility: document.getElementById('create-visibility').value,
        tokenPrice: Math.max(0, Math.min(5000, Number(document.getElementById('create-token-price').value) || 0)),
        isNsfw18: document.getElementById('create-nsfw').checked,
        isVipOnly: document.getElementById('create-vip').checked,
        coverUrl: getSafeImageUrl(document.getElementById('create-cover-url').value),
        avatarUrl: getSafeImageUrl(document.getElementById('create-avatar-url').value),
        type: 'standard',
        htmlTemplate: ''
      };

      var baseUpdatedAt = existingChar ? (existingChar.serverUpdatedAt || existingChar.updatedAt || '') : '';
      var nowIso = new Date().toISOString();
      var savedId;
      var savedCharObj;
      if (existingChar) {
        savedCharObj = Object.assign({}, existingChar, editableFields, { updatedAt: nowIso });
        state.characters[existingIdx] = savedCharObj;
        savedId = existingChar.id;
        state.editingCharId = null;
      } else {
        savedCharObj = Object.assign({
          id: uid('char'),
          authorId: state.currentUser.uid,
          authorName: state.currentUser.displayName,
          status: 'published',
          chatCount: 0,
          likeCount: 0,
          nominationCount: 0,
          comments: [],
          createdAt: nowIso.slice(0, 10),
          updatedAt: nowIso
        }, editableFields);
        state.characters.unshift(savedCharObj);
        savedId = savedCharObj.id;
        trackMission('ms-w1', 1);
        awardXp(45);
      }
      persistAll();
      if (isSyncableServerSession()) {
        enqueueSyncOp({
          type: existingChar ? 'character_update' : 'character_create',
          entityType: 'character',
          entityId: savedId,
          label: (existingChar ? 'Cập nhật nhân vật: ' : 'Tạo nhân vật: ') + name,
          payload: Object.assign({}, savedCharObj),
          baseUpdatedAt: baseUpdatedAt
        });
        if (!isOffline()) {
          flushSyncQueue();
        } else {
          toast('Đã lưu nhân vật "' + name + '" — Chờ đồng bộ.', 'success');
        }
      } else {
        toast('Đã lưu nhân vật "' + name + '"!', 'success');
      }
      navigate('character', savedId);
    });

    // HTML Sandbox
    document.getElementById('html-template-select').addEventListener('change', function (e) {
      var tpl = getHtmlTemplate(e.target.value);
      if (tpl) {
        document.getElementById('html-code-editor').value = tpl;
        updateHtmlSandboxPreview();
      }
    });
    document.getElementById('html-code-editor').addEventListener('input', updateHtmlSandboxPreview);
    document.getElementById('html-char-avatar-url').addEventListener('input', updateHtmlSandboxPreview);
    document.getElementById('html-reset-btn').addEventListener('click', function () {
      state.editingCharId = null;
      document.getElementById('html-char-name').value = '';
      document.getElementById('html-char-greeting').value = '';
      document.getElementById('html-char-avatar-url').value = '';
      document.getElementById('html-template-select').value = '';
      document.getElementById('html-code-editor').value = getHtmlTemplate('status-card');
      updateHtmlSandboxPreview();
    });
    document.getElementById('html-save-btn').addEventListener('click', function () {
      var name = document.getElementById('html-char-name').value.trim();
      var code = document.getElementById('html-code-editor').value;
      if (!name || !code.trim()) {
        toast('Vui lòng nhập tên và mã HTML nhân vật.', 'error');
        return;
      }
      var customGreeting = document.getElementById('html-char-greeting').value.trim();
      var customAvatar = getSafeImageUrl(document.getElementById('html-char-avatar-url').value) || ASSETS.elena;
      var existingIdx = state.editingCharId ? state.characters.findIndex(function (c) { return c.id === state.editingCharId; }) : -1;
      var existingChar = existingIdx !== -1 ? state.characters[existingIdx] : null;
      var htmlEditable = {
        name: name,
        greetings: [customGreeting || (existingChar && existingChar.greetings && existingChar.greetings[0]) || ('Xin chào! Mình là ' + name + '. Rất vui được gặp bạn!')],
        type: 'html',
        htmlTemplate: code,
        avatarUrl: customAvatar
      };

      var baseHtmlUpdatedAt = existingChar ? (existingChar.serverUpdatedAt || existingChar.updatedAt || '') : '';
      var nowHtmlIso = new Date().toISOString();
      var savedId;
      var savedHtmlObj;
      if (existingChar) {
        savedHtmlObj = Object.assign({}, existingChar, htmlEditable, { updatedAt: nowHtmlIso });
        state.characters[existingIdx] = savedHtmlObj;
        savedId = existingChar.id;
        state.editingCharId = null;
      } else {
        savedHtmlObj = Object.assign({
          id: uid('char-html'),
          authorId: state.currentUser.uid,
          authorName: state.currentUser.displayName,
          category: 'Nghệ thuật & Thiết kế',
          shortDescription: 'Nhân vật HTML tương tác an toàn.',
          personality: 'Linh hoạt, giàu chiều sâu.',
          worldLore: 'Thiết kế bằng thẻ HTML trên Sublime.',
          tags: ['HTML'],
          coverUrl: ASSETS.heroEvent,
          status: 'published',
          tokenPrice: 0,
          chatCount: 0,
          likeCount: 0,
          nominationCount: 0,
          comments: [],
          createdAt: nowHtmlIso.slice(0, 10),
          updatedAt: nowHtmlIso
        }, htmlEditable);
        state.characters.unshift(savedHtmlObj);
        savedId = savedHtmlObj.id;
        trackMission('ms-w1', 1);
        awardXp(50);
      }
      persistAll();
      if (isSyncableServerSession()) {
        enqueueSyncOp({
          type: existingChar ? 'character_update' : 'character_create',
          entityType: 'character',
          entityId: savedId,
          label: (existingChar ? 'Cập nhật thẻ HTML: ' : 'Tạo thẻ HTML: ') + name,
          payload: Object.assign({}, savedHtmlObj),
          baseUpdatedAt: baseHtmlUpdatedAt
        });
        if (!isOffline()) {
          flushSyncQueue();
        } else {
          toast('Đã lưu nhân vật HTML — Chờ đồng bộ.', 'success');
        }
      } else {
        toast('Đã lưu nhân vật HTML!', 'success');
      }
      navigate('character', savedId);
    });

    // Character Detail actions
    document.getElementById('detail-back-btn').addEventListener('click', function () { navigate('explore'); });
    document.getElementById('author-back-btn').addEventListener('click', function () { navigate('explore'); });
    document.getElementById('detail-chat-btn').addEventListener('click', function () { openCharacterRoom(state.activeCharId); });
    document.getElementById('detail-like-btn').addEventListener('click', function () {
      var c = getChar(state.activeCharId);
      if (!c) return;
      var idx = state.likes.indexOf(c.id);
      if (idx === -1) {
        state.likes.push(c.id);
        c.likeCount = (c.likeCount || 0) + 1;
        trackMission('ms-d2', 1);
      } else {
        state.likes.splice(idx, 1);
        c.likeCount = Math.max(0, (c.likeCount || 0) - 1);
      }
      persistAll();
      renderCharacterDetail();
    });
    document.getElementById('detail-save-btn').addEventListener('click', function () {
      var c = getChar(state.activeCharId);
      if (!c) return;
      var idx = state.saves.indexOf(c.id);
      if (idx === -1) state.saves.push(c.id);
      else state.saves.splice(idx, 1);
      persistAll();
      renderCharacterDetail();
    });
    document.getElementById('detail-nominate-btn').addEventListener('click', function () {
      var c = getChar(state.activeCharId);
      if (!c) return;
      c.nominationCount = (c.nominationCount || 0) + 1;
      awardXp(10);
      persistAll();
      toast('Đã đề cử nhân vật "' + c.name + '"!', 'success');
    });
    document.getElementById('detail-report-btn').addEventListener('click', function () {
      var c = getChar(state.activeCharId);
      if (!c) return;
      openGenericModal(
        'Báo cáo nội dung',
        '<div class="stack-sm"><label>Lý do báo cáo <strong>' + escapeHtml(c.name) + '</strong></label>' +
        '<input id="rep-reason" class="input" placeholder="Ví dụ: Nội dung không phù hợp / Spam" />' +
        '<textarea id="rep-detail" class="textarea" placeholder="Mô tả chi tiết..."></textarea></div>',
        '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Hủy</button>' +
        '<button type="button" class="btn btn-danger btn-sm" id="rep-submit-btn">Gửi báo cáo</button>'
      );
      document.getElementById('rep-submit-btn').onclick = function () {
        var reason = document.getElementById('rep-reason').value.trim() || 'Vi phạm quy tắc';
        var detail = document.getElementById('rep-detail').value.trim();
        state.reports.unshift({
          id: uid('rp'),
          reporterName: state.currentUser.displayName,
          targetTitle: c.name,
          reason: reason,
          detail: detail,
          status: 'pending',
          createdAt: new Date().toISOString().slice(0, 10)
        });
        persistAll();
        closeModal('generic-modal');
        toast('Đã gửi báo cáo tới Moderator.', 'success');
      };
    });
    document.getElementById('detail-comment-submit').addEventListener('click', function () {
      var c = getChar(state.activeCharId);
      var text = document.getElementById('detail-comment-input').value.trim();
      var rating = Number(document.getElementById('detail-rating-select').value) || 5;
      if (!c || !text) return;
      if (!c.comments) c.comments = [];
      c.comments.unshift({
        id: uid('cm'),
        authorName: state.currentUser.displayName,
        rating: rating,
        content: text,
        createdAt: 'Vừa xong'
      });
      document.getElementById('detail-comment-input').value = '';
      awardXp(10);
      persistAll();
      renderCharacterDetail();
    });

    // Author follow
    document.getElementById('author-follow-btn').addEventListener('click', function () {
      var author = state.users.find(function (u) { return u.uid === state.activeAuthorId; });
      if (!author) return;
      var idx = state.follows.indexOf(author.uid);
      if (idx === -1) {
        state.follows.push(author.uid);
        author.followersCount = (author.followersCount || 0) + 1;
      } else {
        state.follows.splice(idx, 1);
        author.followersCount = Math.max(0, (author.followersCount || 0) - 1);
      }
      persistAll();
      renderAuthor();
    });

    // Messages: User DMs & Groups
    var newDmBtn = document.getElementById('new-dm-btn');
    if (newDmBtn) newDmBtn.addEventListener('click', openNewDmModal);
    var newGrpBtn = document.getElementById('new-group-btn');
    if (newGrpBtn) newGrpBtn.addEventListener('click', openNewGroupModal);
    document.getElementById('dm-chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('dm-chat-input');
      var text = input.value.trim();
      var dm = state.dms.find(function (d) { return d.id === state.activeDmId; });
      if (!dm || !text) return;
      if (!Array.isArray(dm.messages)) dm.messages = [];
      var shouldQueueDm = isSyncableServerSession();
      var dmMsg = {
        id: uid('m'),
        sender: 'me',
        text: text,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        syncStatus: shouldQueueDm ? 'pending' : 'synced'
      };
      dm.messages.push(dmMsg);
      dm.updatedAt = 'Vừa xong';
      input.value = '';
      playUiSound('send');
      persistAll();
      if (shouldQueueDm) {
        enqueueSyncOp({
          type: 'message_send',
          entityType: 'message',
          entityId: dmMsg.id,
          threadType: 'dm',
          threadId: dm.id,
          threadName: dm.peerName || 'Tin nhắn riêng',
          label: 'Gửi tin nhắn tới ' + (dm.peerName || dm.id),
          payload: Object.assign({}, dmMsg)
        });
        if (!isOffline()) flushSyncQueue();
        else toast('Tin nhắn đã vào hàng đợi — Chờ đồng bộ.', 'success');
      }
      renderMessages();
    });
    document.getElementById('group-chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('group-chat-input');
      var text = input.value.trim();
      var grp = state.groups.find(function (g) { return g.id === state.activeGroupId; });
      if (!grp || !text) return;
      if (!Array.isArray(grp.messages)) grp.messages = [];
      var shouldQueueGrp = isSyncableServerSession();
      var grpMsg = {
        id: uid('gm'),
        sender: state.currentUser.displayName,
        text: text,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        syncStatus: shouldQueueGrp ? 'pending' : 'synced'
      };
      grp.messages.push(grpMsg);
      grp.updatedAt = 'Vừa xong';
      input.value = '';
      playUiSound('send');
      persistAll();
      if (shouldQueueGrp) {
        enqueueSyncOp({
          type: 'message_send',
          entityType: 'message',
          entityId: grpMsg.id,
          threadType: 'group',
          threadId: grp.id,
          threadName: grp.name || 'Nhóm chat',
          label: 'Gửi tin nhóm ' + (grp.name || grp.id),
          payload: Object.assign({}, grpMsg)
        });
        if (!isOffline()) flushSyncQueue();
        else toast('Tin nhắn nhóm đã vào hàng đợi — Chờ đồng bộ.', 'success');
      }
      renderMessages();
    });

    // Chat Room controls
    document.getElementById('chat-module-select').addEventListener('change', function (e) {
      state.activeModuleId = e.target.value;
      renderChatRoom();
    });
    var chatSpeedSel = document.getElementById('chat-speed-select');
    if (chatSpeedSel) {
      chatSpeedSel.addEventListener('change', function (e) {
        state.chatSpeed = e.target.value || 'auto';
        persistAll();
        renderChatRoom();
      });
    }
    var personaSelEl = document.getElementById('chat-persona-select');
    if (personaSelEl) {
      personaSelEl.addEventListener('change', function (e) {
        state.activePersonaId = e.target.value || '';
        persistAll();
        renderChatRoom();
      });
    }
    var personasBtn = document.getElementById('chat-personas-btn');
    if (personasBtn) personasBtn.addEventListener('click', function () { closeChatToolsDrawer(); openPersonasModal(); });
    var personaChipBtn = document.getElementById('chat-persona-chip');
    if (personaChipBtn) personaChipBtn.addEventListener('click', openPersonasModal);
    var continueBtnEl = document.getElementById('chat-continue-btn');
    if (continueBtnEl) continueBtnEl.addEventListener('click', continueAiStory);
    var aiSuggestChip = document.getElementById('chat-ai-suggest-chip');
    if (aiSuggestChip) aiSuggestChip.addEventListener('click', fetchAiQuickReplies);

    var memBtn = document.getElementById('chat-memory-btn');
    if (memBtn) memBtn.addEventListener('click', function () { closeAllPopovers(); openMemoryModal(); });
    var phoneBtn = document.getElementById('chat-phone-btn');
    if (phoneBtn) phoneBtn.addEventListener('click', function () { closeAllPopovers(); openCharacterPhone(); });
    var diaryBtn = document.getElementById('chat-diary-btn');
    if (diaryBtn) diaryBtn.addEventListener('click', function () { closeAllPopovers(); openCharacterDiary(); });
    var giftBtn = document.getElementById('chat-gift-btn');
    if (giftBtn) giftBtn.addEventListener('click', function () { closeAllPopovers(); openGiftModal(); });

    var sumBtn = document.getElementById('chat-summary-btn');
    if (sumBtn) sumBtn.addEventListener('click', function () {
      closeAllPopovers();
      var c = getChar(state.activeCharId);
      var msgs = c ? getChatMessages(c.id) : [];
      openGenericModal('Tóm tắt trò chuyện', '<div class="card-soft"><strong>Tổng quan cuộc trò chuyện:</strong><p class="page-sub">Đã trao đổi ' + msgs.length + ' tin nhắn cùng nhân vật. Mối quan hệ đang phát triển tốt đẹp và thân thiết.</p></div>', '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đóng</button>');
    });
    var thoughtsBtn = document.getElementById('chat-thoughts-btn');
    if (thoughtsBtn) thoughtsBtn.addEventListener('click', function () {
      closeAllPopovers();
      var c = getChar(state.activeCharId);
      openGenericModal('Suy nghĩ bên trong · ' + escapeHtml(c ? c.name : ''), '<div class="card-soft"><strong>Suy nghĩ của nhân vật lúc này:</strong><p class="page-sub">"Mình rất thích cách bạn ấy lắng nghe và chia sẻ. Hy vọng buổi trò chuyện này sẽ kéo dài mãi..."</p></div>', '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đóng</button>');
    });
    var dreamBtn = document.getElementById('chat-dream-btn');
    if (dreamBtn) dreamBtn.addEventListener('click', function () {
      closeAllPopovers();
      var c = getChar(state.activeCharId);
      openGenericModal('Giấc mơ · ' + escapeHtml(c ? c.name : ''), '<div class="card-soft"><strong>Góc tâm tư &amp; Giấc mơ:</strong><p class="page-sub">"Mơ thấy cùng bạn dạo bước dưới bầu trời đầy sao và hoàng hôn rực rỡ..."</p></div>', '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đóng</button>');
    });
    var historyBtn = document.getElementById('chat-history-btn');
    if (historyBtn) historyBtn.addEventListener('click', function () {
      closeAllPopovers();
      navigate('messages');
    });
    var favBtn = document.getElementById('chat-fav-btn');
    if (favBtn) favBtn.addEventListener('click', function () {
      closeAllPopovers();
      var c = getChar(state.activeCharId);
      if (c) {
        if (state.saves.indexOf(c.id) === -1) {
          state.saves.push(c.id);
          toast('Đã thêm nhân vật vào danh sách yêu thích!', 'success');
        } else {
          state.saves = state.saves.filter(function (id) { return id !== c.id; });
          toast('Đã bỏ yêu thích nhân vật.', 'success');
        }
        persistAll();
      }
    });

    document.getElementById('chat-regen-btn').addEventListener('click', async function () {
      if (state.isSendingChat) return;
      var c = getChar(state.activeCharId);
      if (!c) return;
      var msgs = getChatMessages(c.id);
      if (msgs.length > 1 && msgs[msgs.length - 1].role === 'assistant') {
        msgs.pop();
        persistAll();
        await requestAiReplyForCharacter(c);
      } else {
        toast('Hãy gửi ít nhất một tin nhắn trước khi tạo lại phản hồi.', 'error');
      }
    });
    document.getElementById('chat-reset-btn').addEventListener('click', function () {
      var c = getChar(state.activeCharId);
      if (!c) return;
      delete state.chats[c.id];
      persistAll();
      renderChatRoom();
      toast('Đã bắt đầu cuộc trò chuyện mới.', 'success');
    });
    var chatUploadEl = document.getElementById('chat-image-upload');
    if (chatUploadEl) {
      chatUploadEl.addEventListener('change', async function (e) {
        try {
          var files = Array.from(e.target.files || []).slice(0, 4);
          for (var i = 0; i < files.length; i++) {
            var f = files[i];
            if (f.type && f.type.indexOf('image/') === 0) {
              var dataUrl = await compressImageFile(f, 1024, 1024);
              state.pendingMedia.images.push({ dataUrl: dataUrl });
            } else {
              var isVideo = f.type && f.type.indexOf('video/') === 0;
              state.pendingMedia.videos.push({
                title: f.name || (isVideo ? 'Video đính kèm' : 'Tệp đính kèm'),
                provider: isVideo ? 'Video' : 'File',
                url: ''
              });
            }
          }
          renderChatRoom();
        } catch (_err) {
          toast('Không thể đọc tệp đã chọn, vui lòng thử tệp khác.', 'error');
        } finally {
          e.target.value = '';
          closeAllPopovers();
        }
      });
    }
    var mediaLinkBtn = document.getElementById('chat-media-link-btn');
    if (mediaLinkBtn) {
      mediaLinkBtn.addEventListener('click', function () {
        openGenericModal(
          'Đính kèm liên kết YouTube / TikTok / Pinterest',
          '<div class="field"><label for="media-link-input">Dán URL HTTPS hợp lệ</label><input id="media-link-input" class="input" placeholder="https://www.youtube.com/watch?v=... hoặc https://i.pinimg.com/..." /></div>',
          '<button type="button" class="btn btn-primary btn-sm" id="media-link-resolve-btn">Tải &amp; Đính kèm</button>'
        );
        document.getElementById('media-link-resolve-btn').onclick = async function () {
          var url = document.getElementById('media-link-input').value.trim();
          if (!url) return;
          try {
            var res = await apiFetch('/api/media/resolve', { method: 'POST', body: JSON.stringify({ url: url }) });
            if (res.kind === 'image' && res.image) state.pendingMedia.images.push(res.image);
            else if (res.kind === 'video' && res.video) state.pendingMedia.videos.push(res.video);
            closeModal('generic-modal');
            renderChatRoom();
            toast('Đã đính kèm media thành công!', 'success');
          } catch (err) {
            toast(err.message, 'error');
          }
        };
      });
    }
    var chatSuggestBtn = document.getElementById('chat-suggest-btn');
    if (chatSuggestBtn) {
      chatSuggestBtn.addEventListener('click', fetchAiQuickReplies);
    }
    document.getElementById('chat-send-form').addEventListener('submit', function (e) {
      e.preventDefault();
      sendChatMessage();
    });
    document.getElementById('chat-message-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });

    // Gift Code Redeem
    async function submitGiftCode() {
      if (isOffline()) {
        toast('Đang ngoại tuyến. Đổi mã nhận Xu / Kim cương cần kết nối mạng.', 'error');
        return;
      }
      var input = document.getElementById('gift-code-input');
      if (!input) return;
      var codeStr = input.value.trim().toUpperCase();
      if (!codeStr) {
        toast('Vui lòng nhập mã quà tặng.', 'error');
        input.focus();
        return;
      }
      if (isHttpOrigin()) {
        if (!requireServerWalletSession('đổi mã quà tặng')) return;
        try {
          var res = await apiFetch('/api/wallet/redeem-code', {
            method: 'POST',
            body: JSON.stringify({ code: codeStr })
          });
          if (res && res.user) {
            applyServerUser(res.user);
            addTransaction(res.rewardType, 'reward', res.amount, 'Đổi mã ' + res.code);
            trackMission('ms-o1', 1);
            input.value = '';
            persistAll();
            playUiSound('reward');
            toast('Đổi mã thành công! Nhận +' + res.amount + ' ' + (res.rewardType === 'gems' ? 'Kim cương' : 'Xu') + '.', 'success');
            renderAll();
          }
        } catch (err) {
          toast((err && err.message) || 'Không thể đổi mã quà tặng lúc này.', 'error');
        }
        return;
      }

      var found = state.giftCodes.find(function (gc) { return gc.code.toUpperCase() === codeStr && gc.active; });
      if (!found) {
        toast('Mã quà tặng không hợp lệ hoặc đã hết hạn.', 'error');
        return;
      }
      var uidKey = state.currentUser.uid;
      if ((found.usedBy || []).indexOf(uidKey) !== -1) {
        toast('Bạn đã sử dụng mã này rồi.', 'error');
        return;
      }
      found.usedBy = (found.usedBy || []).concat([uidKey]);
      found.usedCount = (found.usedCount || 0) + 1;
      state.currentUser[found.rewardType] = (state.currentUser[found.rewardType] || 0) + found.amount;
      addTransaction(found.rewardType, 'reward', found.amount, 'Đổi mã ' + found.code);
      trackMission('ms-o1', 1);
      awardXp(25);
      input.value = '';
      persistAll();
      playUiSound('reward');
      toast('Đổi mã thành công! Nhận +' + found.amount + ' ' + (found.rewardType === 'gems' ? 'Kim cương' : 'Xu') + '.', 'success');
      renderAll();
    }
    document.getElementById('redeem-code-btn').addEventListener('click', submitGiftCode);
    document.getElementById('gift-code-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitGiftCode();
      }
    });

    // Friend Invite Code Copy & Redeem
    var copyInviteCodeBtn = document.getElementById('copy-invite-code-btn');
    if (copyInviteCodeBtn) {
      copyInviteCodeBtn.addEventListener('click', function () {
        if (!state.currentUser || state.currentUser.isGuest) {
          toast('Vui lòng đăng nhập để nhận và chia sẻ mã mời của bạn.', 'error');
          openModal('auth-modal');
          return;
        }
        var code = ensureLocalInviteCode(state.currentUser);
        persistAll();
        copyPlainText(code, 'Đã sao chép mã mời: ' + code);
      });
    }
    var copyInviteLinkBtn = document.getElementById('copy-invite-link-btn');
    if (copyInviteLinkBtn) {
      copyInviteLinkBtn.addEventListener('click', function () {
        if (!state.currentUser || state.currentUser.isGuest) {
          toast('Vui lòng đăng nhập để nhận và chia sẻ link mời của bạn.', 'error');
          openModal('auth-modal');
          return;
        }
        var code = ensureLocalInviteCode(state.currentUser);
        persistAll();
        copyPlainText(getInviteShareLink(code), 'Đã sao chép liên kết mời bạn bè!');
      });
    }
    async function submitInviteCode() {
      if (isOffline()) {
        toast('Đang ngoại tuyến. Áp dụng mã mời nhận Xu / Kim cương cần kết nối mạng.', 'error');
        return;
      }
      var input = document.getElementById('invite-code-input');
      if (!input) return;
      var codeStr = input.value.trim().toUpperCase();
      if (!codeStr || !/^[A-Z0-9-]{4,24}$/.test(codeStr)) {
        toast('Vui lòng nhập mã mời hợp lệ (VD: SUB-AB12CD).', 'error');
        input.focus();
        return;
      }
      var u = state.currentUser;
      if (!u || u.isGuest) {
        toast('Vui lòng đăng nhập để áp dụng mã mời bạn bè.', 'error');
        openModal('auth-modal');
        return;
      }
      var myCode = ensureLocalInviteCode(u);
      if (u.invitedByCode) {
        toast('Bạn đã áp dụng mã mời ' + u.invitedByCode + ' trước đó rồi.', 'error');
        return;
      }
      if (codeStr === myCode) {
        toast('Bạn không thể tự nhập mã mời của chính mình.', 'error');
        return;
      }

      if (isHttpOrigin() && state.authToken && !isLocalDemoAccount()) {
        try {
          var res = await apiFetch('/api/referrals/redeem', {
            method: 'POST',
            body: JSON.stringify({ code: codeStr })
          });
          if (res && res.user) {
            applyServerUser(res.user);
            var rw = res.reward || { gems: 20, coins: 100 };
            addTransaction('gems', 'reward', rw.gems, 'Nhập mã mời ' + codeStr);
            addTransaction('coins', 'reward', rw.coins, 'Nhập mã mời ' + codeStr);
            input.value = '';
            try { localStorage.removeItem(STORAGE_KEYS.pendingRefCode); } catch (_e) {}
            playUiSound('reward');
            toast('Áp dụng mã mời của ' + (res.inviterName || 'bạn bè') + ' thành công! +' + rw.gems + ' KC, +' + rw.coins + ' Xu.', 'success');
            renderAll();
            return;
          }
        } catch (err) {
          toast(err.message || 'Không thể áp dụng mã mời lúc này.', 'error');
          return;
        }
      }

      // Local / demo fallback
      var inviterLocal = state.users.find(function (other) {
        return other.uid !== u.uid && ensureLocalInviteCode(other) === codeStr;
      });
      if (!inviterLocal) {
        toast('Không tìm thấy mã mời này (chế độ cục bộ chỉ khớp người dùng trên thiết bị này).', 'error');
        return;
      }
      u.invitedByCode = codeStr;
      u.gems = (u.gems || 0) + 20;
      u.coins = (u.coins || 0) + 100;
      inviterLocal.invitedCount = (Number(inviterLocal.invitedCount) || 0) + 1;
      inviterLocal.gems = (inviterLocal.gems || 0) + 30;
      inviterLocal.coins = (inviterLocal.coins || 0) + 150;
      addTransaction('gems', 'reward', 20, 'Nhập mã mời ' + codeStr);
      addTransaction('coins', 'reward', 100, 'Nhập mã mời ' + codeStr);
      awardXp(30);
      input.value = '';
      try { localStorage.removeItem(STORAGE_KEYS.pendingRefCode); } catch (_e) {}
      persistAll();
      playUiSound('reward');
      toast('Áp dụng mã mời thành công! Nhận +20 KC và +100 Xu.', 'success');
      renderAll();
    }
    var redeemInviteBtn = document.getElementById('redeem-invite-btn');
    if (redeemInviteBtn) redeemInviteBtn.addEventListener('click', submitInviteCode);
    var inviteCodeInput = document.getElementById('invite-code-input');
    if (inviteCodeInput) {
      inviteCodeInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitInviteCode();
        }
      });
    }

    // Topbar Settings, Password, Logout & Profile Shortcuts
    function openAccountPasswordModal() {
      if (state.currentUser.isGuest) {
        openModal('auth-modal');
        return;
      }
      openGenericModal(
        'Thiết lập / Đổi mật khẩu',
        '<div class="stack-sm">' +
        '<div class="field"><label for="pw-cur">Mật khẩu hiện tại (để trống nếu thêm lần đầu)</label><input id="pw-cur" type="password" class="input" /></div>' +
        '<div class="field"><label for="pw-new">Mật khẩu mới (6+ ký tự)</label><input id="pw-new" type="password" class="input" minlength="6" /></div>' +
        '<div class="field"><label for="pw-conf">Xác nhận mật khẩu mới</label><input id="pw-conf" type="password" class="input" minlength="6" /></div>' +
        '</div>',
        '<button type="button" class="btn btn-primary btn-sm" id="pw-save-btn">Cập nhật mật khẩu</button>'
      );
      document.getElementById('pw-save-btn').onclick = async function () {
        if (isOffline()) {
          toast('Đang ngoại tuyến. Đổi mật khẩu cần kết nối mạng.', 'error');
          return;
        }
        try {
          var res = await apiFetch('/api/auth/set-password', {
            method: 'POST',
            body: JSON.stringify({
              currentPassword: document.getElementById('pw-cur').value,
              newPassword: document.getElementById('pw-new').value,
              confirmPassword: document.getElementById('pw-conf').value
            })
          });
          closeModal('generic-modal');
          toast(res.message || 'Đã cập nhật mật khẩu.', 'success');
        } catch (err) {
          toast(err.message, 'error');
        }
      };
    }

    async function performAccountLogout() {
      var unsyncedCount = (state.syncQueue || []).length + (state.conflicts || []).length;
      var runLogout = async function () {
        if (isHttpOrigin() && state.authToken && !isOffline()) {
          try { await apiFetch('/api/auth/logout', { method: 'POST' }); } catch (_e) {}
        }
        clearPrivateDeviceDataOnLogout();
        toast('Đã đăng xuất và xóa dữ liệu riêng trên máy.', 'success');
        renderAll();
      };
      if (unsyncedCount > 0) {
        openConfirmModal({
          title: 'Còn dữ liệu chưa đồng bộ!',
          message: 'Bạn còn ' + unsyncedCount + ' mục chờ đồng bộ hoặc xung đột trên máy. Nếu đăng xuất ngay, các thay đổi chưa đồng bộ sẽ bị xóa khỏi thiết bị.',
          confirmText: 'Vẫn đăng xuất & xóa',
          danger: true,
          onConfirm: runLogout
        });
        return;
      }
      await runLogout();
    }

    var topbarSettingsBtn = document.getElementById('topbar-settings-btn');
    if (topbarSettingsBtn) {
      topbarSettingsBtn.addEventListener('click', function () {
        function renderSettingsModal() {
          var isDark = document.documentElement.classList.contains('dark');
          var canInstall = !isStandalonePwa();
          var isGuest = Boolean(state.currentUser && state.currentUser.isGuest);
          openGenericModal(
            'Cài đặt',
            '<div class="settings-list">' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Cửa hàng</strong><span class="meta-line">Vật phẩm, gói nâng cấp và ưu đãi</span></div>' +
            '<button type="button" id="settings-shop-btn" class="btn btn-sm">Mở</button>' +
            '</div>' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Nhiệm vụ &amp; Đổi mã</strong><span class="meta-line">Nhận thưởng mỗi ngày và nhập giftcode</span></div>' +
            '<button type="button" id="settings-missions-btn" class="btn btn-sm">Mở</button>' +
            '</div>' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Lộ trình 1–100</strong><span class="meta-line">Xem cấp độ và nhận quà mốc</span></div>' +
            '<button type="button" id="settings-levels-btn" class="btn btn-sm">Xem</button>' +
            '</div>' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Giao diện</strong><span class="meta-line">Chuyển giữa chế độ sáng và tối</span></div>' +
            '<button type="button" id="settings-theme-btn" class="btn btn-sm">' + (isDark ? 'Tối' : 'Sáng') + '</button>' +
            '</div>' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Âm thanh giao diện</strong><span class="meta-line">Hiệu ứng nhẹ khi thao tác</span></div>' +
            '<button type="button" id="settings-sound-btn" class="btn btn-sm">' + (state.soundMuted ? 'Tắt' : 'Bật') + '</button>' +
            '</div>' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Nội dung 18+</strong><span class="meta-line">Hiển thị hoặc ẩn nhân vật nhạy cảm</span></div>' +
            '<button type="button" id="settings-nsfw-btn" class="btn btn-sm">' + (state.showNsfw ? 'Đang hiện' : 'Đang ẩn') + '</button>' +
            '</div>' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Đồng bộ ngoại tuyến</strong><span class="meta-line">Xem hoặc thử lại hàng đợi dữ liệu</span></div>' +
            '<button type="button" id="settings-sync-btn" class="btn btn-sm">Mở hàng đợi</button>' +
            '</div>' +
            '<div class="settings-row">' +
            '<div class="settings-copy"><strong>Mật khẩu tài khoản</strong><span class="meta-line">Thiết lập hoặc cập nhật mật khẩu</span></div>' +
            '<button type="button" id="settings-password-btn" class="btn btn-sm">Đặt mật khẩu</button>' +
            '</div>' +
            (canInstall
              ? '<div class="settings-row">' +
                '<div class="settings-copy"><strong>Ứng dụng Sublime</strong><span class="meta-line">Thêm ra màn hình chính điện thoại</span></div>' +
                '<button type="button" id="settings-install-btn" class="btn btn-primary btn-sm">Cài đặt</button>' +
                '</div>'
              : '') +
            (!isGuest
              ? '<div class="settings-row settings-row--danger">' +
                '<div class="settings-copy"><strong>Tài khoản</strong><span class="meta-line">Thoát khỏi phiên đăng nhập hiện tại</span></div>' +
                '<button type="button" id="settings-logout-btn" class="btn btn-danger btn-sm">Đăng xuất</button>' +
                '</div>'
              : '') +
            '</div>',
            '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Xong</button>'
          );

          var stShop = document.getElementById('settings-shop-btn');
          if (stShop) stShop.onclick = function () {
            closeModal('generic-modal');
            navigate('shop');
          };
          var stMissions = document.getElementById('settings-missions-btn');
          if (stMissions) stMissions.onclick = function () {
            closeModal('generic-modal');
            navigate('missions');
          };
          var stLevels = document.getElementById('settings-levels-btn');
          if (stLevels) stLevels.onclick = function () {
            closeModal('generic-modal');
            openLevelsModal();
          };
          var stTheme = document.getElementById('settings-theme-btn');
          if (stTheme) stTheme.onclick = function () {
            var topTheme = document.getElementById('theme-toggle-btn');
            if (topTheme) topTheme.click();
            renderSettingsModal();
          };
          var stSound = document.getElementById('settings-sound-btn');
          if (stSound) stSound.onclick = function () {
            state.soundMuted = !state.soundMuted;
            persistAll();
            renderTopAndSidebar();
            renderSettingsModal();
          };
          var stNsfw = document.getElementById('settings-nsfw-btn');
          if (stNsfw) stNsfw.onclick = function () {
            state.showNsfw = !state.showNsfw;
            persistAll();
            if (state.view === 'home') renderHome();
            if (state.view === 'explore') renderExplore();
            renderSettingsModal();
          };
          var stSync = document.getElementById('settings-sync-btn');
          if (stSync) stSync.onclick = function () {
            openSyncQueueModal();
          };
          var stPwd = document.getElementById('settings-password-btn');
          if (stPwd) stPwd.onclick = function () {
            openAccountPasswordModal();
          };
          var stInstall = document.getElementById('settings-install-btn');
          if (stInstall) stInstall.onclick = function () {
            closeModal('generic-modal');
            triggerPwaInstall();
          };
          var stLogout = document.getElementById('settings-logout-btn');
          if (stLogout) stLogout.onclick = function () {
            closeModal('generic-modal');
            performAccountLogout();
          };
        }
        renderSettingsModal();
      });
    }

    document.getElementById('profile-edit-btn').addEventListener('click', function () {
      var u = state.currentUser;
      openGenericModal(
        'Chỉnh sửa hồ sơ cá nhân',
        '<div class="stack-sm">' +
        '<div class="field"><label for="edit-prof-name">Tên hiển thị</label><input id="edit-prof-name" class="input" maxlength="60" value="' + escapeHtml(u.displayName) + '" /></div>' +
        '<div class="field"><label for="edit-prof-bio">Tiểu sử</label><textarea id="edit-prof-bio" class="textarea" maxlength="500">' + escapeHtml(u.bio || '') + '</textarea></div>' +
        '<div class="field"><label>Đổi ảnh đại diện</label><input type="file" id="edit-prof-avatar-file" accept="image/*" /></div>' +
        '</div>',
        '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Hủy</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="save-prof-confirm">Lưu thay đổi</button>'
      );
      var uploadedAvatar = u.avatarUrl || '';
      document.getElementById('edit-prof-avatar-file').onchange = async function (e) {
        if (e.target.files && e.target.files[0]) {
          uploadedAvatar = await compressImageFile(e.target.files[0], 400, 400);
        }
      };
      document.getElementById('save-prof-confirm').onclick = async function () {
        var nextName = document.getElementById('edit-prof-name').value.trim() || u.displayName;
        var nextBio = document.getElementById('edit-prof-bio').value.trim();
        var baseProfUpdatedAt = state.currentUser.serverUpdatedAt || state.currentUser.updatedAt || '';
        var nowProfIso = new Date().toISOString();
        state.currentUser.displayName = nextName;
        state.currentUser.bio = nextBio;
        state.currentUser.avatarUrl = uploadedAvatar;
        state.currentUser.updatedAt = nowProfIso;
        var dirIdx = state.users.findIndex(function (usr) {
          return usr.uid === state.currentUser.uid || (usr.email && state.currentUser.email && usr.email.toLowerCase() === state.currentUser.email.toLowerCase());
        });
        if (dirIdx !== -1) {
          state.users[dirIdx] = Object.assign({}, state.users[dirIdx], {
            displayName: nextName,
            bio: nextBio,
            avatarUrl: uploadedAvatar,
            updatedAt: nowProfIso
          });
        }
        syncLocalAuthUserSnapshot(state.currentUser);
        persistAll();
        closeModal('generic-modal');
        if (isSyncableServerSession()) {
          enqueueSyncOp({
            type: 'profile_update',
            entityType: 'profile',
            entityId: state.currentUser.uid,
            label: 'Cập nhật hồ sơ (' + nextName + ')',
            payload: {
              displayName: nextName,
              bio: nextBio,
              avatarUrl: uploadedAvatar.startsWith('data:') ? '' : uploadedAvatar,
              updatedAt: nowProfIso
            },
            baseUpdatedAt: baseProfUpdatedAt
          });
          if (!isOffline()) {
            await flushSyncQueue();
            toast('Đã cập nhật hồ sơ!', 'success');
          } else {
            toast('Đã lưu hồ sơ trên máy — Chờ đồng bộ.', 'success');
          }
        } else {
          toast('Đã cập nhật hồ sơ!', 'success');
        }
        renderAll();
      };
    });



    // Auth Modal Forms
    var apiInput = document.getElementById('auth-api-base-input');
    var apiSaveBtn = document.getElementById('auth-api-save-btn');
    var apiClearBtn = document.getElementById('auth-api-clear-btn');
    if (apiInput) apiInput.value = getApiBaseUrl();
    if (apiClearBtn && RUNTIME.hasBackend) {
      apiClearBtn.textContent = 'Dùng máy chủ mặc định';
    }
    if (apiSaveBtn) {
      apiSaveBtn.addEventListener('click', function () {
        var raw = apiInput ? apiInput.value.trim() : '';
        if (!raw) {
          setApiBaseUrl('');
          toast(
            RUNTIME.hasBackend
              ? 'Đã khôi phục kết nối máy chủ mặc định.'
              : 'Đã chuyển sang chế độ web tĩnh cục bộ.',
            'success'
          );
          return;
        }
        var savedUrl = setApiBaseUrl(raw);
        if (!savedUrl) {
          toast('URL máy chủ không hợp lệ (cần bắt đầu bằng https:// hoặc http://).', 'error');
          return;
        }
        if (apiInput) apiInput.value = savedUrl;
        toast('Đã kết nối máy chủ API: ' + savedUrl, 'success');
      });
    }
    if (apiClearBtn) {
      apiClearBtn.addEventListener('click', function () {
        setApiBaseUrl('');
        if (apiInput) apiInput.value = '';
        toast(
          RUNTIME.hasBackend
            ? 'Đã chuyển về máy chủ mặc định của ứng dụng.'
            : 'Đã chuyển về chế độ chạy độc lập trên trình duyệt.',
          'success'
        );
      });
    }

    var googleAuthBtn = document.getElementById('auth-google-btn');
    if (googleAuthBtn) googleAuthBtn.addEventListener('click', handleGoogleLogin);
    var facebookAuthBtn = document.getElementById('auth-facebook-btn');
    if (facebookAuthBtn) facebookAuthBtn.addEventListener('click', handleFacebookLogin);

    // Quick switch links inside auth modal
    document.querySelectorAll('[data-auth-switch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextTab = btn.getAttribute('data-auth-switch');
        if (nextTab) switchAuthTab(nextTab);
      });
    });

    // Show / hide password toggles inside auth modal
    document.querySelectorAll('#auth-modal [data-toggle-pw]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-toggle-pw');
        var inp = targetId ? document.getElementById(targetId) : null;
        if (!inp) return;
        var reveal = inp.type === 'password';
        inp.type = reveal ? 'text' : 'password';
        btn.classList.toggle('is-visible', reveal);
        btn.setAttribute('aria-label', reveal ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      });
    });

    // Login mode switcher (Password vs OTP)
    document.querySelectorAll('#auth-login-form [data-login-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLoginMode(btn.getAttribute('data-login-mode'));
      });
    });

    // Digits-only sanitization for OTP inputs
    ['reg-otp', 'login-otp', 'reset-otp'].forEach(function (id) {
      var otpEl = document.getElementById(id);
      if (!otpEl) return;
      otpEl.addEventListener('input', function () {
        var digits = otpEl.value.replace(/\D/g, '').slice(0, 6);
        if (otpEl.value !== digits) otpEl.value = digits;
      });
    });

    // Live password match & length feedback
    ['reg-password', 'reg-confirm'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { updatePasswordPairHint('reg-password', 'reg-confirm', 'reg-pw-hint'); });
    });
    ['reset-new-password', 'reset-confirm-password'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { updatePasswordPairHint('reset-new-password', 'reset-confirm-password', 'reset-pw-hint'); });
    });

    document.getElementById('reg-send-otp-btn').addEventListener('click', async function () {
      clearAuthStatus();
      if (isOffline()) {
        showAuthFail('Đang ngoại tuyến. Đăng ký và gửi mã OTP cần kết nối mạng.');
        return;
      }
      var btn = document.getElementById('reg-send-otp-btn');
      if (btn.disabled) return;
      var email = document.getElementById('reg-email').value.trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuthFail('Vui lòng nhập email hợp lệ.'); return; }

      function issueLocalRegisterOtp() {
        var map = getLocalAuthMap();
        if (map[email]) {
          toast('Email này đã được đăng ký trên trình duyệt. Hãy đăng nhập ngay!', 'error');
          return;
        }
        var code = String(Math.floor(100000 + Math.random() * 900000));
        localPendingOtp[email + ':register'] = { code: code, expiresAt: Date.now() + 300000 };
        renderBotOtpNotice(
          document.getElementById('reg-bot-otp-box'),
          document.getElementById('reg-otp'),
          { deliveryChannel: 'bot_inbox', botName: 'Bot OTP Cục bộ', botOtp: code, expiresInSec: 300 }
        );
        startOtpCooldown(btn, 25);
        toast('Đã tạo mã xác thực 6 số!', 'success');
      }

      if (!isHttpOrigin()) {
        issueLocalRegisterOtp();
        return;
      }

      btn.disabled = true;
      var prevLabel = btn.getAttribute('data-default-label') || btn.textContent;
      btn.setAttribute('data-default-label', prevLabel);
      btn.textContent = 'Đang gửi...';
      try {
        var res = await apiFetch('/api/auth/otp/send', {
          method: 'POST',
          body: JSON.stringify({ email: email, purpose: 'register' })
        });
        renderBotOtpNotice(
          document.getElementById('reg-bot-otp-box'),
          document.getElementById('reg-otp'),
          res,
          'Mã OTP đã được gửi tới email của bạn.'
        );
        startOtpCooldown(btn, res.cooldownSec || 20);
        toast(res.deliveryChannel === 'bot_inbox' ? 'Bot OTP 24/24 đã cấp mã xác thực!' : 'Đã gửi mã OTP tới email!', 'success');
      } catch (err) {
        btn.disabled = false;
        btn.textContent = prevLabel;
        if (shouldFallbackStaticAuth(err)) {
          issueLocalRegisterOtp();
        } else {
          setAuthStatus(err.message, false);
          toast(err.message, 'error');
        }
      }
    });

    document.getElementById('auth-register-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      clearAuthStatus();
      if (isOffline()) {
        showAuthFail('Đang ngoại tuyến. Đăng ký tài khoản cần kết nối mạng.');
        return;
      }
      var name = document.getElementById('reg-name').value.trim();
      var email = document.getElementById('reg-email').value.trim().toLowerCase();
      var otp = document.getElementById('reg-otp').value.replace(/\D/g, '');
      var password = document.getElementById('reg-password').value;
      var confirmPassword = document.getElementById('reg-confirm').value;

      if (name.length < 2) { showAuthFail('Tên hiển thị phải có ít nhất 2 ký tự.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuthFail('Email không hợp lệ.'); return; }
      if (!/^\d{6}$/.test(otp)) { showAuthFail('Mã OTP phải gồm đúng 6 chữ số.'); return; }
      if (password.length < 6 || password.length > 128) { showAuthFail('Mật khẩu phải từ 6 đến 128 ký tự.'); return; }
      if (password !== confirmPassword) { showAuthFail('Mật khẩu xác nhận không khớp.'); return; }

      async function completeLocalRegister() {
        var map = getLocalAuthMap();
        if (map[email]) { toast('Email này đã tồn tại trên trình duyệt. Hãy chuyển sang tab Đăng nhập.', 'error'); return; }
        var pending = localPendingOtp[email + ':register'];
        if (pending && (Date.now() > pending.expiresAt || otp !== pending.code)) {
          toast('Mã OTP không đúng hoặc đã hết hạn.', 'error');
          return;
        }
        if (!pending) {
          toast('Vui lòng bấm Nhận mã OTP để lấy mã xác thực 6 số.', 'error');
          return;
        }
        delete localPendingOtp[email + ':register'];
        var salt = uid('salt');
        var pwHash = await hashLocalPassword(email, password, salt);
        var localUser = {
          uid: uid('local-user'),
          displayName: name,
          email: email,
          avatarUrl: '',
          bio: 'Thành viên Sublime.',
          staffRole: 'none',
          tier: 'user',
          creatorLevel: 'none',
          gems: 50,
          coins: 200,
          level: 1,
          xp: 0,
          claimedLevels: [],
          badges: ['Thành viên mới'],
          followersCount: 0,
          authSource: 'local_web'
        };
        map[email] = { salt: salt, hash: pwHash, user: localUser };
        saveLocalAuthMap(map);
        setAuthToken('');
        applyServerUser(localUser);
        closeModal('auth-modal');
        toast('Đăng ký thành công (Chế độ demo, chưa kết nối máy chủ).', 'success');
        renderAll();
      }

      if (!isHttpOrigin()) {
        await completeLocalRegister();
        return;
      }

      var submitBtn = document.getElementById('reg-submit-btn');
      setAuthBtnBusy(submitBtn, true, 'Đang đăng ký...');
      try {
        var res = await apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: name,
            email: email,
            otp: otp,
            password: password,
            confirmPassword: confirmPassword
          })
        });
        if (res.deviceOtpProof) saveDeviceOtpProof(email, res.deviceOtpProof);
        if (res.token && res.user) {
          setAuthToken(res.token);
          applyServerUser(res.user);
          document.getElementById('auth-register-form').reset();
          var regBox = document.getElementById('reg-bot-otp-box');
          if (regBox) { regBox.textContent = ''; regBox.classList.add('hidden'); }
          closeModal('auth-modal');
          toast('Đăng ký và đăng nhập thành công!', 'success');
          renderAll();
        }
      } catch (err) {
        if (shouldFallbackStaticAuth(err)) {
          await completeLocalRegister();
        } else {
          setAuthStatus(err.message, false);
          toast(err.message, 'error');
        }
      } finally {
        setAuthBtnBusy(submitBtn, false);
      }
    });

    var loginSendOtpBtn = document.getElementById('login-send-otp-btn');
    if (loginSendOtpBtn) {
      loginSendOtpBtn.addEventListener('click', async function () {
        clearAuthStatus();
        if (isOffline()) {
          showAuthFail('Đang ngoại tuyến. Gửi OTP đăng nhập cần kết nối mạng.');
          return;
        }
        if (loginSendOtpBtn.disabled) return;
        var email = document.getElementById('login-email').value.trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showAuthFail('Vui lòng nhập email hợp lệ.');
          return;
        }

        function issueLocalLoginOtp() {
          var map = getLocalAuthMap();
          if (!map[email]) {
            toast('Chưa có tài khoản cục bộ cho email này. Hãy sang tab Đăng ký OTP.', 'error');
            return;
          }
          var code = String(Math.floor(100000 + Math.random() * 900000));
          localPendingOtp[email + ':login'] = { code: code, expiresAt: Date.now() + 300000 };
          renderBotOtpNotice(
            document.getElementById('login-bot-otp-box'),
            document.getElementById('login-otp'),
            { deliveryChannel: 'bot_inbox', botName: 'Bot OTP Cục bộ', botOtp: code, expiresInSec: 300 }
          );
          startOtpCooldown(loginSendOtpBtn, 25);
          toast('Đã tạo mã OTP đăng nhập cục bộ!', 'success');
        }

        if (!isHttpOrigin()) {
          issueLocalLoginOtp();
          return;
        }

        loginSendOtpBtn.disabled = true;
        var prevLabel = loginSendOtpBtn.getAttribute('data-default-label') || loginSendOtpBtn.textContent;
        loginSendOtpBtn.setAttribute('data-default-label', prevLabel);
        loginSendOtpBtn.textContent = 'Đang gửi...';
        try {
          var res = await apiFetch('/api/auth/otp/send', {
            method: 'POST',
            body: JSON.stringify({
              email: email,
              purpose: 'login',
              deviceProof: getDeviceOtpProof(email)
            })
          });
          renderBotOtpNotice(
            document.getElementById('login-bot-otp-box'),
            document.getElementById('login-otp'),
            res,
            'Mã OTP đăng nhập đã được gửi tới email của bạn.'
          );
          startOtpCooldown(loginSendOtpBtn, res.cooldownSec || 20);
          toast(res.deliveryChannel === 'bot_inbox' ? 'Bot OTP 24/24 đã cấp mã đăng nhập!' : 'Đã gửi mã OTP đăng nhập tới email!', 'success');
        } catch (err) {
          loginSendOtpBtn.disabled = false;
          loginSendOtpBtn.textContent = prevLabel;
          if (shouldFallbackStaticAuth(err)) {
            issueLocalLoginOtp();
          } else {
            setAuthStatus(err.message, false);
            toast(err.message, 'error');
          }
        }
      });
    }

    document.getElementById('auth-login-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      clearAuthStatus();
      if (isOffline()) {
        showAuthFail('Đang ngoại tuyến. Đăng nhập tài khoản cần kết nối mạng.');
        return;
      }
      var email = document.getElementById('login-email').value.trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showAuthFail('Vui lòng nhập email hợp lệ.');
        return;
      }

      var isOtpLogin = state.loginMode === 'otp';
      var password = document.getElementById('login-password').value;
      var loginOtp = (document.getElementById('login-otp') ? document.getElementById('login-otp').value : '').replace(/\D/g, '');
      if (isOtpLogin) {
        if (!/^\d{6}$/.test(loginOtp)) {
          showAuthFail('Vui lòng nhập đủ mã OTP 6 chữ số.');
          return;
        }
      } else if (!password) {
        showAuthFail('Vui lòng nhập mật khẩu.');
        return;
      }

      async function completeLocalLogin() {
        var map = getLocalAuthMap();
        var record = map[email];
        if (!record) {
          toast('Chế độ web tĩnh chưa có tài khoản này trên trình duyệt. Hãy sang tab Đăng ký OTP để tạo tài khoản ngay!', 'error');
          return;
        }
        if (isOtpLogin) {
          var pending = localPendingOtp[email + ':login'];
          if (!pending || Date.now() > pending.expiresAt || loginOtp !== pending.code) {
            toast('Mã OTP không đúng hoặc đã hết hạn.', 'error');
            return;
          }
          delete localPendingOtp[email + ':login'];
        } else {
          if (!record.salt || !record.hash) {
            toast('Tài khoản cục bộ chưa thiết lập mật khẩu.', 'error');
            return;
          }
          var candidate = await hashLocalPassword(email, password, record.salt);
          if (candidate !== record.hash) {
            toast('Email hoặc mật khẩu không đúng.', 'error');
            return;
          }
        }
        setAuthToken('');
        var safeLocalUser = Object.assign({}, record.user, { staffRole: 'none', authSource: 'local_web' });
        applyServerUser(safeLocalUser);
        closeModal('auth-modal');
        toast('Đăng nhập thành công (Chế độ demo, chưa kết nối máy chủ).', 'success');
        renderAll();
      }

      if (!isHttpOrigin()) {
        await completeLocalLogin();
        return;
      }

      var submitBtn = document.getElementById('login-submit-btn');
      setAuthBtnBusy(submitBtn, true, 'Đang đăng nhập...');
      try {
        var res = isOtpLogin
          ? await apiFetch('/api/auth/login-otp', {
              method: 'POST',
              body: JSON.stringify({ email: email, otp: loginOtp })
            })
          : await apiFetch('/api/auth/login', {
              method: 'POST',
              body: JSON.stringify({ email: email, password: password })
            });
        if (res.deviceOtpProof) saveDeviceOtpProof(email, res.deviceOtpProof);
        if (res.token && res.user) {
          setAuthToken(res.token);
          applyServerUser(res.user);
          document.getElementById('login-password').value = '';
          var loginOtpInp = document.getElementById('login-otp');
          if (loginOtpInp) loginOtpInp.value = '';
          var loginBox = document.getElementById('login-bot-otp-box');
          if (loginBox) { loginBox.textContent = ''; loginBox.classList.add('hidden'); }
          closeModal('auth-modal');
          toast('Đăng nhập thành công!', 'success');
          renderAll();
        }
      } catch (err) {
        if (shouldFallbackStaticAuth(err)) {
          await completeLocalLogin();
        } else {
          setAuthStatus(err.message, false);
          toast(err.message, 'error');
        }
      } finally {
        setAuthBtnBusy(submitBtn, false);
      }
    });

    document.getElementById('reset-send-otp-btn').addEventListener('click', async function () {
      clearAuthStatus();
      if (isOffline()) {
        showAuthFail('Đang ngoại tuyến. Gửi OTP đặt lại mật khẩu cần kết nối mạng.');
        return;
      }
      var btn = document.getElementById('reset-send-otp-btn');
      if (btn.disabled) return;
      var email = document.getElementById('reset-email').value.trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuthFail('Vui lòng nhập email đã đăng ký.'); return; }

      function issueLocalResetOtp() {
        var map = getLocalAuthMap();
        if (!map[email]) {
          toast('Không tìm thấy tài khoản cục bộ cho email này.', 'error');
          return;
        }
        var code = String(Math.floor(100000 + Math.random() * 900000));
        localPendingOtp[email + ':reset'] = { code: code, expiresAt: Date.now() + 300000 };
        renderBotOtpNotice(
          document.getElementById('reset-otp-status'),
          document.getElementById('reset-otp'),
          { deliveryChannel: 'bot_inbox', botName: 'Bot OTP Cục bộ', botOtp: code, expiresInSec: 300 }
        );
        startOtpCooldown(btn, 25);
        toast('Đã tạo mã đặt lại mật khẩu cục bộ!', 'success');
      }

      if (!isHttpOrigin()) {
        issueLocalResetOtp();
        return;
      }

      btn.disabled = true;
      var prevLabel = btn.getAttribute('data-default-label') || btn.textContent;
      btn.setAttribute('data-default-label', prevLabel);
      btn.textContent = 'Đang gửi...';
      try {
        var res = await apiFetch('/api/auth/otp/send', {
          method: 'POST',
          body: JSON.stringify({
            email: email,
            purpose: 'reset',
            deviceProof: getDeviceOtpProof(email)
          })
        });
        renderBotOtpNotice(
          document.getElementById('reset-otp-status'),
          document.getElementById('reset-otp'),
          res,
          'Mã OTP đặt lại mật khẩu đã được gửi tới hộp thư của bạn.'
        );
        startOtpCooldown(btn, res.cooldownSec || 20);
        toast(res.deliveryChannel === 'bot_inbox' ? 'Bot OTP 24/24 đã cấp mã đặt lại mật khẩu!' : 'Đã gửi mã OTP đặt lại mật khẩu qua Email.', 'success');
      } catch (err) {
        btn.disabled = false;
        btn.textContent = prevLabel;
        if (shouldFallbackStaticAuth(err)) {
          issueLocalResetOtp();
        } else {
          setAuthStatus(err.message, false);
          toast(err.message, 'error');
        }
      }
    });

    document.getElementById('auth-reset-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      clearAuthStatus();
      if (isOffline()) {
        showAuthFail('Đang ngoại tuyến. Đặt lại mật khẩu cần kết nối mạng.');
        return;
      }
      var email = document.getElementById('reset-email').value.trim().toLowerCase();
      var otp = document.getElementById('reset-otp').value.replace(/\D/g, '');
      var newPassword = document.getElementById('reset-new-password').value;
      var confirmPassword = document.getElementById('reset-confirm-password').value;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuthFail('Email không hợp lệ.'); return; }
      if (!/^\d{6}$/.test(otp)) { showAuthFail('Mã OTP phải gồm đúng 6 chữ số.'); return; }
      if (newPassword.length < 6 || newPassword.length > 128) { showAuthFail('Mật khẩu mới phải từ 6 đến 128 ký tự.'); return; }
      if (newPassword !== confirmPassword) { showAuthFail('Mật khẩu xác nhận không khớp.'); return; }

      async function completeLocalReset() {
        var map = getLocalAuthMap();
        var record = map[email];
        var pending = localPendingOtp[email + ':reset'];
        if (!record) { toast('Không tìm thấy tài khoản cục bộ.', 'error'); return; }
        if (!pending || Date.now() > pending.expiresAt || otp !== pending.code) { toast('Mã OTP không đúng hoặc đã hết hạn.', 'error'); return; }
        delete localPendingOtp[email + ':reset'];
        var salt = uid('salt');
        record.salt = salt;
        record.hash = await hashLocalPassword(email, newPassword, salt);
        saveLocalAuthMap(map);
        document.getElementById('auth-reset-form').reset();
        document.getElementById('login-email').value = email;
        toast('Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.', 'success');
        switchAuthTab('login');
      }

      if (!isHttpOrigin()) {
        await completeLocalReset();
        return;
      }

      var submitBtn = document.getElementById('reset-submit-btn');
      setAuthBtnBusy(submitBtn, true, 'Đang cập nhật...');
      try {
        var res = await apiFetch('/api/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({
            email: email,
            otp: otp,
            newPassword: newPassword,
            confirmPassword: confirmPassword
          })
        });
        if (res && res.deviceOtpProof) saveDeviceOtpProof(email, res.deviceOtpProof);
        document.getElementById('auth-reset-form').reset();
        var stBox = document.getElementById('reset-otp-status');
        if (stBox) { stBox.textContent = ''; stBox.classList.add('hidden'); }
        document.getElementById('login-email').value = email;
        toast('Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.', 'success');
        switchAuthTab('login');
      } catch (err) {
        if (shouldFallbackStaticAuth(err)) {
          await completeLocalReset();
        } else {
          setAuthStatus(err.message, false);
          toast(err.message, 'error');
        }
      } finally {
        setAuthBtnBusy(submitBtn, false);
      }
    });

    // Admin header buttons
    document.getElementById('admin-sync-users-btn').addEventListener('click', syncAdminDataFromServer);
    document.getElementById('admin-export-xls-btn').addEventListener('click', exportExcelReport);
    document.getElementById('admin-export-csv-btn').addEventListener('click', exportUsersCsv);
  }

  // Global Delegated Click Handler for Dynamic Views
  document.addEventListener('click', async function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    var menuToggleBtn = target.closest('[data-menu-toggle]');
    if (menuToggleBtn) {
      e.preventDefault();
      e.stopPropagation();
      var anchor = menuToggleBtn.closest('.menu-anchor');
      var menuId = menuToggleBtn.getAttribute('data-menu-toggle');
      var panel = anchor ? anchor.querySelector('.popover-panel') : document.getElementById(menuId);
      if (!panel) return;
      var wasOpen = !panel.classList.contains('hidden');
      closeAllPopovers();
      if (!wasOpen) {
        panel.classList.remove('hidden', 'popover-panel--up-right');
        menuToggleBtn.setAttribute('aria-expanded', 'true');
        if (anchor) anchor.classList.add('is-open');
        var host = menuToggleBtn.closest('.char-card, .inbox-row, .mission-row, .shop-card, .card-soft, .forum-card, .couple-card, .recent-chat-card, .event-card');
        if (host) host.classList.add('has-open-menu');
        if (menuToggleBtn.closest('.inbox-row')) {
          var rect = panel.getBoundingClientRect();
          if (rect.bottom > window.innerHeight - 80) {
            panel.classList.add('popover-panel--up-right');
          }
        }
      }
      return;
    }

    if (!target.closest('.popover-panel')) {
      closeAllPopovers();
    } else if (target.closest('.popover-item') && !target.closest('label.popover-item')) {
      closeAllPopovers();
    }

    var closeBtn = target.closest('[data-close-modal]');
    if (closeBtn) {
      closeModal(closeBtn.getAttribute('data-close-modal'));
      return;
    }

    var navBtn = target.closest('[data-nav]');
    if (navBtn) {
      navigate(navBtn.getAttribute('data-nav'));
      return;
    }

    if (target.closest('[data-checkin-day]')) {
      claimDailyCheckin();
      return;
    }

    if (target.id === 'home-restore-events-inline') {
      state.hiddenEvents = [];
      persistAll();
      renderHome();
      return;
    }

    var hideEvBtn = target.closest('[data-hide-event]');
    if (hideEvBtn) {
      var hEvId = hideEvBtn.getAttribute('data-hide-event');
      if ((state.hiddenEvents || []).indexOf(hEvId) === -1) {
        state.hiddenEvents.push(hEvId);
        persistAll();
        renderHome();
        toast('Đã ẩn sự kiện khỏi Trang chủ.', 'success');
      }
      return;
    }

    var openConflictBtn = target.closest('[data-open-conflict]');
    if (openConflictBtn) {
      var cfId = openConflictBtn.getAttribute('data-open-conflict');
      var cfObj = (state.conflicts || []).find(function (c) { return c.conflictId === cfId; });
      if (cfObj) openConflictResolutionModal(cfObj);
      return;
    }

    var resolveConflictBtn = target.closest('[data-resolve-conflict]');
    if (resolveConflictBtn) {
      resolveConflictChoice(
        resolveConflictBtn.getAttribute('data-resolve-conflict'),
        resolveConflictBtn.getAttribute('data-choice')
      );
      return;
    }

    var retryOpBtn = target.closest('[data-retry-sync-op]');
    if (retryOpBtn) {
      if (isOffline()) {
        toast('Đang ngoại tuyến, chưa thể thử lại lúc này.', 'error');
        return;
      }
      var opIdToRetry = retryOpBtn.getAttribute('data-retry-sync-op');
      flushSyncQueue({ retryErrors: true, onlyOpId: opIdToRetry }).then(function () {
        if (document.getElementById('modal-retry-all-sync-btn')) openSyncQueueModal();
      });
      return;
    }

    var dropOpBtn = target.closest('[data-drop-sync-op]');
    if (dropOpBtn) {
      var opIdDrop = dropOpBtn.getAttribute('data-drop-sync-op');
      state.syncQueue = (state.syncQueue || []).filter(function (o) { return o.opId !== opIdDrop; });
      persistAll();
      renderAll();
      openSyncQueueModal();
      toast('Đã xóa mục khỏi hàng đợi đồng bộ.', 'success');
      return;
    }

    if (target.id === 'modal-retry-all-sync-btn') {
      if (isOffline()) {
        toast('Đang ngoại tuyến, chưa thể đồng bộ.', 'error');
        return;
      }
      closeModal('generic-modal');
      flushSyncQueue({ retryErrors: true });
      return;
    }

    var claimEvBtn = target.closest('[data-claim-event]');
    if (claimEvBtn) {
      if (isOffline()) {
        toast('Đang ngoại tuyến. Nhận thưởng Xu / Kim cương cần kết nối mạng.', 'error');
        return;
      }
      var cEvId = claimEvBtn.getAttribute('data-claim-event');
      var cEv = (state.events || []).find(function (item) { return item.id === cEvId; });
      if (cEv && (state.claimedEvents || []).indexOf(cEvId) === -1) {
        var evProg = getEventProgress(cEv);
        if (!evProg.ready) {
          toast('Chưa đạt điều kiện nhận thưởng (' + evProg.current + '/' + evProg.target + ').', 'error');
          return;
        }
        if (isHttpOrigin()) {
          if (!requireServerWalletSession('nhận thưởng sự kiện')) return;
          try {
            var evRes = await apiFetch('/api/wallet/claim-event', {
              method: 'POST',
              body: JSON.stringify({ eventId: cEvId })
            });
            if (evRes && evRes.user) {
              applyServerUser(evRes.user);
              if (cEv.rewardGems) addTransaction('gems', 'reward', Number(cEv.rewardGems), 'Sự kiện: ' + cEv.title);
              if (cEv.rewardCoins) addTransaction('coins', 'reward', Number(cEv.rewardCoins), 'Sự kiện: ' + cEv.title);
              playUiSound('reward');
              persistAll();
              closeModal('generic-modal');
              toast('Đã nhận thưởng sự kiện "' + cEv.title + '"!', 'success');
              renderAll();
            }
          } catch (err) {
            toast((err && err.message) || 'Không thể nhận thưởng sự kiện lúc này.', 'error');
          }
          return;
        }
        state.claimedEvents.push(cEvId);
        if (cEv.rewardGems) {
          state.currentUser.gems = (state.currentUser.gems || 0) + Number(cEv.rewardGems);
          addTransaction('gems', 'reward', Number(cEv.rewardGems), 'Sự kiện: ' + cEv.title);
        }
        if (cEv.rewardCoins) {
          state.currentUser.coins = (state.currentUser.coins || 0) + Number(cEv.rewardCoins);
          addTransaction('coins', 'reward', Number(cEv.rewardCoins), 'Sự kiện: ' + cEv.title);
        }
        if (cEv.badge) {
          if (!Array.isArray(state.currentUser.badges)) state.currentUser.badges = ['Thành viên mới'];
          if (state.currentUser.badges.indexOf(cEv.badge) === -1) state.currentUser.badges.push(cEv.badge);
        }
        awardXp(cEv.rewardXp || 50);
        playUiSound('reward');
        persistAll();
        closeModal('generic-modal');
        toast('Đã nhận thưởng sự kiện "' + cEv.title + '"!', 'success');
        renderAll();
      }
      return;
    }

    var joinEvBtn = target.closest('[data-join-event]');
    if (joinEvBtn) {
      var jEv = (state.events || []).find(function (item) { return item.id === joinEvBtn.getAttribute('data-join-event'); });
      if (jEv) {
        if (jEv.actionNav === 'create') state.createTab = 'html';
        navigate(jEv.actionNav || 'explore');
      }
      return;
    }

    var evBtn = target.closest('[data-open-event]');
    if (evBtn) {
      var ev = (state.events || []).find(function (item) { return item.id === evBtn.getAttribute('data-open-event'); });
      if (ev) {
        var dProg = getEventProgress(ev);
        var dClaimed = (state.claimedEvents || []).indexOf(ev.id) !== -1;
        openGenericModal(
          ev.title,
          '<div class="stack-sm">' +
          '<div class="event-banner"><img src="' + escapeHtml(ev.bannerUrl || ASSETS.heroEvent) + '" alt="' + escapeHtml(ev.title) + '" referrerpolicy="no-referrer" /></div>' +
          '<div class="meta-line">' + escapeHtml(ev.rewardText) + ' · ' + escapeHtml(getDaysRemainingText(ev.endsAt)) + '</div>' +
          '<div class="row-between"><span class="meta-line">Tiến độ: ' + dProg.current + '/' + dProg.target + '</span><span class="meta-line tabular">' + dProg.pct + '%</span></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + dProg.pct + '%;"></div></div>' +
          '<p class="no-margin prose-body">' + escapeHtml(ev.detail || ev.subtitle) + '</p>' +
          '</div>',
          '<button type="button" class="btn btn-sm" data-close-modal="generic-modal">Đóng</button>' +
          (dClaimed
            ? '<button type="button" class="btn btn-sm" disabled>✓ Đã nhận thưởng</button>'
            : dProg.ready
              ? '<button type="button" class="btn btn-primary btn-sm" data-claim-event="' + escapeHtml(ev.id) + '">Nhận thưởng ngay</button>'
              : '<button type="button" class="btn btn-primary btn-sm" id="event-join-btn">Tham gia ngay</button>')
        );
        var jBtn = document.getElementById('event-join-btn');
        if (jBtn) {
          jBtn.onclick = function () {
            closeModal('generic-modal');
            if (ev.actionNav === 'create') state.createTab = 'html';
            navigate(ev.actionNav || 'explore');
          };
        }
      }
      return;
    }

    var lbSubBtn = target.closest('[data-leaderboard-sub]');
    if (lbSubBtn) {
      state.leaderboardTab = lbSubBtn.getAttribute('data-leaderboard-sub') || 'characters';
      renderExplore();
      return;
    }

    var readArt = target.closest('[data-read-article]');
    if (readArt) {
      var art = SEED_ARTICLES.find(function (a) { return a.id === readArt.getAttribute('data-read-article'); });
      if (art) {
        openGenericModal(
          art.title,
          '<div class="stack-sm"><div class="meta-line">' + escapeHtml(art.kind) + ' · Tác giả: ' + escapeHtml(art.authorName) + '</div>' +
          '<div class="prose-article">' + escapeHtml(art.content) + '</div></div>'
        );
      }
      return;
    }

    var voteCp = target.closest('[data-vote-couple]');
    if (voteCp) {
      var cpId = voteCp.getAttribute('data-vote-couple');
      var cpObj = state.couples.find(function (cp) { return cp.id === cpId; });
      if (cpObj) {
        var vIdx = state.votedCouples.indexOf(cpId);
        if (vIdx === -1) {
          state.votedCouples.push(cpId);
          cpObj.votes = (cpObj.votes || 0) + 1;
          awardXp(10);
          toast('Đã bình chọn cho cặp đôi ' + cpObj.aName + ' × ' + cpObj.bName + '!', 'success');
        } else {
          state.votedCouples.splice(vIdx, 1);
          cpObj.votes = Math.max(0, (cpObj.votes || 0) - 1);
        }
        persistAll();
        renderExplore();
      }
      return;
    }

    var exTab = target.closest('[data-explore-tab]');
    if (exTab) {
      state.exploreTab = exTab.getAttribute('data-explore-tab');
      renderExplore();
      return;
    }

    if (target.id === 'confirm-ok-btn') {
      var cb = state.pendingConfirm;
      state.pendingConfirm = null;
      closeModal('confirm-modal');
      if (typeof cb === 'function') await cb();
      return;
    }

    if (target.id === 'explore-reset-filters-btn') {
      state.searchQuery = '';
      state.exploreGenre = 'Tất cả';
      state.exploreType = 'all';
      state.exploreSort = 'popular';
      state.pagination.exploreChars = 1;
      var sEl = document.getElementById('global-search-input');
      if (sEl) sEl.value = '';
      var sortEl = document.getElementById('explore-sort-select');
      if (sortEl) sortEl.value = 'popular';
      renderExplore();
      return;
    }

    var pageBtn = target.closest('[data-page-key]');
    if (pageBtn && !pageBtn.disabled) {
      var pKey = pageBtn.getAttribute('data-page-key');
      var pNum = Math.max(1, Number(pageBtn.getAttribute('data-page-num')) || 1);
      state.pagination[pKey] = pNum;
      if (pKey === 'levels') {
        renderProfile();
        var lvAnchor = document.getElementById('profile-shop-panel');
        if (lvAnchor) {
          var lvTop = lvAnchor.getBoundingClientRect().top + window.scrollY - 72;
          window.scrollTo({ top: Math.max(0, lvTop), behavior: 'smooth' });
        }
      } else if (pKey === 'exploreChars' || pKey === 'exploreForum') {
        renderExplore();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (pKey === 'profileChars') {
        renderProfile();
      } else if (pKey === 'adminUsers') {
        renderAdmin();
      }
      return;
    }

    var genreBtn = target.closest('[data-genre]');
    if (genreBtn) {
      state.exploreGenre = genreBtn.getAttribute('data-genre');
      state.pagination.exploreChars = 1;
      renderExplore();
      return;
    }

    var typeBtn = target.closest('[data-explore-type]');
    if (typeBtn) {
      state.exploreType = typeBtn.getAttribute('data-explore-type');
      state.pagination.exploreChars = 1;
      renderExplore();
      return;
    }

    var cTab = target.closest('[data-create-tab]');
    if (cTab) {
      state.createTab = cTab.getAttribute('data-create-tab');
      renderCreate();
      return;
    }

    var aiAssist = target.closest('[data-ai-assist]');
    if (aiAssist) {
      var field = aiAssist.getAttribute('data-ai-assist');
      var nameVal = document.getElementById('create-name').value.trim();
      var catVal = document.getElementById('create-category').value;
      try {
        var res = await apiFetch('/api/ai/assist', {
          method: 'POST',
          body: JSON.stringify({ field: field, name: nameVal || 'Nhân vật mới', category: catVal })
        });
        if (field === 'shortDescription') document.getElementById('create-short-desc').value = res.text || '';
        if (field === 'greeting') document.getElementById('create-greeting').value = res.text || '';
        if (field === 'personality') document.getElementById('create-personality').value = res.text || '';
        toast('Đã gợi ý nội dung bằng AI!', 'success');
      } catch (err) {
        toast(err.message, 'error');
      }
      return;
    }

    var openChat = target.closest('[data-open-chat]');
    if (openChat) {
      openCharacterRoom(openChat.getAttribute('data-open-chat'));
      return;
    }

    var openChar = target.closest('[data-open-char]');
    if (openChar) {
      navigate('character', openChar.getAttribute('data-open-char'));
      return;
    }

    var openAuthor = target.closest('[data-open-author]');
    if (openAuthor) {
      navigate('author', openAuthor.getAttribute('data-open-author'));
      return;
    }

    var likeChar = target.closest('[data-like-char]');
    if (likeChar) {
      var cid = likeChar.getAttribute('data-like-char');
      var c = getChar(cid);
      if (c) {
        var lidx = state.likes.indexOf(cid);
        if (lidx === -1) {
          state.likes.push(cid);
          c.likeCount = (c.likeCount || 0) + 1;
          trackMission('ms-d2', 1);
        } else {
          state.likes.splice(lidx, 1);
          c.likeCount = Math.max(0, (c.likeCount || 0) - 1);
        }
        persistAll();
        renderAll();
      }
      return;
    }

    var likeForum = target.closest('[data-like-forum]');
    if (likeForum) {
      var fp = state.forumPosts.find(function (p) { return p.id === likeForum.getAttribute('data-like-forum'); });
      if (fp) {
        fp.likesCount = (fp.likesCount || 0) + 1;
        persistAll();
        renderExplore();
      }
      return;
    }

    if (target.closest('#detail-edit-btn')) {
      var ed = getChar(state.activeCharId);
      if (!ed) return;
      state.editingCharId = ed.id;
      if (ed.type === 'html') {
        state.createTab = 'html';
        navigate('create');
        document.getElementById('html-char-name').value = ed.name || '';
        document.getElementById('html-char-greeting').value = (ed.greetings && ed.greetings[0]) || '';
        document.getElementById('html-char-avatar-url').value = ed.avatarUrl || '';
        document.getElementById('html-code-editor').value = ed.htmlTemplate || getHtmlTemplate('status-card');
        updateHtmlSandboxPreview();
        return;
      }
      state.createTab = 'standard';
      navigate('create');
      document.getElementById('create-name').value = ed.name;
      document.getElementById('create-category').value = ed.category || 'Đời thường';
      document.getElementById('create-short-desc').value = ed.shortDescription || '';
      document.getElementById('create-greeting').value = (ed.greetings && ed.greetings[0]) || '';
      document.getElementById('create-personality').value = ed.personality || '';
      document.getElementById('create-lore').value = ed.worldLore || '';
      document.getElementById('create-tags').value = (ed.tags || []).join(', ');
      document.getElementById('create-tone').value = ed.tone || '';
      document.getElementById('create-visibility').value = ed.visibility || 'public';
      document.getElementById('create-token-price').value = String(ed.tokenPrice || 0);
      document.getElementById('create-nsfw').checked = Boolean(ed.isNsfw18);
      document.getElementById('create-vip').checked = Boolean(ed.isVipOnly);
      document.getElementById('create-cover-url').value = ed.coverUrl || '';
      document.getElementById('create-avatar-url').value = ed.avatarUrl || '';
      var covImg = document.getElementById('create-cover-img');
      var safeCov = getSafeImageUrl(ed.coverUrl);
      covImg.src = safeCov || '';
      covImg.classList.toggle('hidden', !safeCov);
      var avPrev = document.getElementById('create-avatar-preview');
      var safeAvEd = getSafeImageUrl(ed.avatarUrl);
      avPrev.innerHTML = safeAvEd ? '<img src="' + escapeHtml(safeAvEd) + '" alt="Avatar" referrerpolicy="no-referrer" />' : escapeHtml(firstLetter(ed.name));
      return;
    }

    if (target.closest('#detail-delete-btn')) {
      var delChar = getChar(state.activeCharId);
      if (!delChar) return;
      openConfirmModal({
        title: 'Xóa nhân vật?',
        message: 'Bạn có chắc muốn xóa nhân vật "' + delChar.name + '"? Hành động này không thể hoàn tác.',
        confirmText: 'Xóa vĩnh viễn',
        danger: true,
        onConfirm: function () {
          deleteCharacterById(delChar.id);
        }
      });
      return;
    }

    var msgTab = target.closest('[data-msg-tab]');
    if (msgTab) {
      state.msgTab = msgTab.getAttribute('data-msg-tab');
      state.mobileThreadOpen = false;
      renderMessages();
      return;
    }

    if (target.closest('#dm-back-btn') || target.closest('#group-back-btn')) {
      state.mobileThreadOpen = false;
      renderMessages();
      return;
    }

    if (target.closest('[data-trigger-new-dm]')) {
      openNewDmModal();
      return;
    }

    if (target.closest('[data-trigger-new-group]')) {
      openNewGroupModal();
      return;
    }

    var openDm = target.closest('[data-open-dm]');
    if (openDm) {
      state.activeDmId = openDm.getAttribute('data-open-dm');
      state.mobileThreadOpen = true;
      var dmObj = state.dms.find(function (d) { return d.id === state.activeDmId; });
      if (dmObj) dmObj.unread = 0;
      persistAll();
      renderTopAndSidebar();
      renderMessages();
      if (window.innerWidth < 960) window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    var openGrp = target.closest('[data-open-group]');
    if (openGrp) {
      state.activeGroupId = openGrp.getAttribute('data-open-group');
      state.mobileThreadOpen = true;
      renderMessages();
      if (window.innerWidth < 960) window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    var grpInfoTrigger = target.closest('[data-group-info]');
    if (grpInfoTrigger) {
      openGroupInfoModal(grpInfoTrigger.getAttribute('data-group-info'));
      return;
    }

    if (target.closest('#group-info-btn') || target.closest('#group-header-info-btn')) {
      if (state.activeGroupId) openGroupInfoModal(state.activeGroupId);
      return;
    }

    if (target.id === 'mark-all-notifs-btn') {
      state.notifications.forEach(function (n) { n.read = true; });
      persistAll();
      renderAll();
      return;
    }

    if (target.closest('#notif-back-profile-btn')) {
      state.profileTab = 'chars';
      navigate('profile', null, { scrollToProfileTabs: true });
      return;
    }

    var nSubBtn = target.closest('[data-notif-subtab]');
    if (nSubBtn) {
      state.notifSubTab = nSubBtn.getAttribute('data-notif-subtab') || 'notifications';
      renderNotificationsPage();
      return;
    }

    var openNotifPageBtn = target.closest('[data-open-notif-page]');
    if (openNotifPageBtn) {
      state.notifSubTab = openNotifPageBtn.getAttribute('data-open-notif-page') || 'notifications';
      navigate('notifications');
      return;
    }

    if (target.closest('[data-open-notif-compose]')) {
      if (!isAdminCaller()) {
        toast('Chỉ quản trị viên mới có quyền đăng thông báo.', 'error');
        return;
      }
      openCreateNotificationModal();
      return;
    }

    var notifMarkReadBtn = target.closest('[data-notif-mark-read]');
    if (notifMarkReadBtn) {
      var mrId = notifMarkReadBtn.getAttribute('data-notif-mark-read');
      var mrObj = state.notifications.find(function (x) { return x.id === mrId; });
      if (mrObj) { mrObj.read = true; persistAll(); renderAll(); }
      return;
    }

    var toggleNotifCmBtn = target.closest('[data-toggle-notif-comments]');
    if (toggleNotifCmBtn) {
      if (!isAdminCaller()) {
        toast('Chỉ quản trị viên mới có quyền bật/tắt bình luận thông báo.', 'error');
        return;
      }
      var tId = toggleNotifCmBtn.getAttribute('data-toggle-notif-comments');
      var tObj = state.notifications.find(function (x) { return x.id === tId; });
      if (tObj) {
        tObj.allowComments = tObj.allowComments === false ? true : false;
        persistAll();
        toast(tObj.allowComments ? 'Đã bật bình luận.' : 'Đã tắt bình luận.', 'success');
        renderAll();
      }
      return;
    }

    var submitNotifCmBtn = target.closest('[data-submit-notif-comment]');
    if (submitNotifCmBtn) {
      var sId = submitNotifCmBtn.getAttribute('data-submit-notif-comment');
      var sObj = state.notifications.find(function (x) { return x.id === sId; });
      var sInput = document.querySelector('[data-notif-comment-input="' + sId + '"]');
      var cmText = sInput ? sInput.value.trim() : '';
      if (!sObj || sObj.allowComments === false || !cmText) return;
      if (!Array.isArray(sObj.comments)) sObj.comments = [];
      sObj.comments.push({
        id: uid('nc'),
        authorName: (state.currentUser && state.currentUser.displayName) || 'Thành viên',
        content: cmText.slice(0, 300),
        createdAt: 'Vừa xong'
      });
      persistAll();
      renderAll();
      return;
    }

    var delNotifCmBtn = target.closest('[data-del-notif-comment]');
    if (delNotifCmBtn) {
      var partsCm = (delNotifCmBtn.getAttribute('data-del-notif-comment') || '').split('|');
      var cNotif = state.notifications.find(function (x) { return x.id === partsCm[0]; });
      if (cNotif && Array.isArray(cNotif.comments)) {
        cNotif.comments = cNotif.comments.filter(function (c) { return c.id !== partsCm[1]; });
        persistAll();
        renderAll();
      }
      return;
    }

    var openNotifImg = target.closest('[data-open-notif-img]');
    if (openNotifImg) {
      var safeImgUrl = getSafeMediaUrl(openNotifImg.getAttribute('data-open-notif-img'), 'image');
      if (safeImgUrl) {
        openGenericModal(
          'Xem ảnh',
          '<img src="' + escapeHtml(safeImgUrl) + '" alt="Ảnh thông báo" class="notif-lightbox-img" referrerpolicy="no-referrer" />',
          '<button type="button" class="btn btn-primary btn-sm" data-close-modal="generic-modal">Đóng</button>'
        );
      }
      return;
    }

    var unfollowBtn = target.closest('[data-unfollow-uid]');
    if (unfollowBtn) {
      var ufId = unfollowBtn.getAttribute('data-unfollow-uid');
      state.follows = (state.follows || []).filter(function (id) { return id !== ufId; });
      persistAll();
      toast('Đã bỏ theo dõi.', 'success');
      renderAll();
      return;
    }

    var copyMsgBtn = target.closest('[data-copy-msg]');
    if (copyMsgBtn) {
      var chatChar = getChar(state.activeCharId);
      var idxCopy = Number(copyMsgBtn.getAttribute('data-copy-msg'));
      var chatList = chatChar ? getChatMessages(chatChar.id) : [];
      var msgObj = chatList[idxCopy];
      if (msgObj && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msgObj.content || '').then(function () {
          toast('Đã sao chép tin nhắn.', 'success');
        }).catch(function () {});
      }
      return;
    }

    var rmPendingImg = target.closest('[data-remove-pending-img]');
    if (rmPendingImg) {
      state.pendingMedia.images.splice(Number(rmPendingImg.getAttribute('data-remove-pending-img')), 1);
      renderChatRoom();
      return;
    }

    var rmPendingVid = target.closest('[data-remove-pending-vid]');
    if (rmPendingVid) {
      state.pendingMedia.videos.splice(Number(rmPendingVid.getAttribute('data-remove-pending-vid')), 1);
      renderChatRoom();
      return;
    }

    var useSuggest = target.closest('[data-use-suggest]');
    if (useSuggest) {
      sendChatMessage(useSuggest.getAttribute('data-use-suggest'));
      return;
    }

    var claimMission = target.closest('[data-claim-mission]');
    if (claimMission) {
      if (isOffline()) {
        toast('Đang ngoại tuyến. Nhận thưởng nhiệm vụ (Xu / Kim cương) cần kết nối mạng.', 'error');
        return;
      }
      var ms = state.missions.find(function (m) { return m.id === claimMission.getAttribute('data-claim-mission'); });
      if (ms && ms.progress >= ms.target && ms.status !== 'claimed') {
        if (isHttpOrigin()) {
          if (!requireServerWalletSession('nhận thưởng nhiệm vụ')) return;
          try {
            var msRes = await apiFetch('/api/wallet/claim-mission', {
              method: 'POST',
              body: JSON.stringify({ missionId: ms.id })
            });
            if (msRes && msRes.user) {
              ms.status = 'claimed';
              applyServerUser(msRes.user);
              addTransaction(ms.rewardType, 'reward', ms.rewardAmount, 'Hoàn thành nhiệm vụ: ' + ms.title);
              playUiSound('reward');
              persistAll();
              toast('Đã nhận thưởng nhiệm vụ!', 'success');
              renderAll();
            }
          } catch (err) {
            toast((err && err.message) || 'Không thể nhận thưởng nhiệm vụ lúc này.', 'error');
          }
          return;
        }
        ms.status = 'claimed';
        state.currentUser[ms.rewardType] = (state.currentUser[ms.rewardType] || 0) + ms.rewardAmount;
        addTransaction(ms.rewardType, 'reward', ms.rewardAmount, 'Hoàn thành nhiệm vụ: ' + ms.title);
        awardXp(ms.xp || 35);
        playUiSound('reward');
        persistAll();
        toast('Đã nhận thưởng nhiệm vụ!', 'success');
        renderAll();
      }
      return;
    }

    var pTab = target.closest('[data-profile-tab]');
    if (pTab) {
      if (typeof stopAllProfileGameTimers === 'function') stopAllProfileGameTimers();
      state.gamesStandalone = false;
      profileGames.mobilePlaying = false;
      state.profileTab = pTab.getAttribute('data-profile-tab');
      if (state.profileTab === 'shop' && state.profileShopSubTab === 'levels') {
        var curLvProg = getLevelProgress((state.currentUser && state.currentUser.xp) || 0, (state.currentUser && state.currentUser.level) || 1);
        if (!state.pagination.levels) state.pagination.levels = Math.max(1, Math.ceil(curLvProg.level / 20));
      }
      renderTopAndSidebar();
      renderProfile();
      updateDocumentTitle();
      return;
    }

    var psTab = target.closest('[data-profile-shop-tab]');
    if (psTab) {
      state.profileTab = 'shop';
      state.profileShopSubTab = psTab.getAttribute('data-profile-shop-tab') || 'shop';
      if (state.profileShopSubTab === 'levels') {
        var subLvProg = getLevelProgress((state.currentUser && state.currentUser.xp) || 0, (state.currentUser && state.currentUser.level) || 1);
        state.pagination.levels = Math.max(1, Math.ceil(subLvProg.level / 20));
      }
      renderTopAndSidebar();
      renderProfile();
      updateDocumentTitle();
      return;
    }

    if (target.closest('#profile-levels-claim-all-btn')) {
      claimLevelRewards('all');
      return;
    }

    if (target.id === 'ticket-submit-btn') {
      var subj = document.getElementById('ticket-subject-input').value.trim();
      var msg = document.getElementById('ticket-msg-input').value.trim();
      if (!subj || !msg) return;
      state.tickets.unshift({
        id: uid('tk'),
        ownerName: state.currentUser.displayName,
        subject: subj,
        message: msg,
        status: 'open',
        createdAt: new Date().toISOString().slice(0, 10)
      });
      persistAll();
      toast('Đã gửi yêu cầu hỗ trợ!', 'success');
      renderProfile();
      return;
    }

    var claimLv = target.closest('[data-claim-level]');
    if (claimLv) {
      claimLevelRewards(Number(claimLv.getAttribute('data-claim-level')));
      return;
    }

    var authTab = target.closest('[data-auth-tab]');
    if (authTab) {
      switchAuthTab(authTab.getAttribute('data-auth-tab'));
      return;
    }

    var aTab = target.closest('[data-admin-tab]');
    if (aTab) {
      if (!isAdminCaller()) return;
      state.adminTab = aTab.getAttribute('data-admin-tab');
      if (
        (state.adminTab === 'bots' || state.adminTab === 'users' || state.adminTab === 'chat_modules' || state.adminTab === 'vip_orders' || state.adminTab === 'codes' || state.adminTab === 'events') &&
        isHttpOrigin() &&
        state.authToken
      ) {
        syncAdminDataFromServer();
      }
      renderAdmin();
      return;
    }

    var saveUserBtn = target.closest('[data-admin-save-user]');
    if (saveUserBtn) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Chỉ quản trị viên mới có quyền chỉnh sửa tài khoản.', 'error'); return; }
      var uidTarget = saveUserBtn.getAttribute('data-admin-save-user');
      var uObj = state.users.find(function (u) { return u.uid === uidTarget; });
      if (!uObj) return;
      var role = document.querySelector('[data-admin-user-role="' + uidTarget + '"]').value;
      var tier = document.querySelector('[data-admin-user-tier="' + uidTarget + '"]').value;
      var lv = clampLevel(document.querySelector('[data-admin-user-level="' + uidTarget + '"]').value);
      var gems = Math.max(0, Math.floor(Number(document.querySelector('[data-admin-user-gems="' + uidTarget + '"]').value) || 0));
      var coins = Math.max(0, Math.floor(Number(document.querySelector('[data-admin-user-coins="' + uidTarget + '"]').value) || 0));
      if (!isHttpOrigin() || !state.authToken) {
        toast('Quyền Admin và số dư chỉ được kiểm tra và thay đổi trên máy chủ.', 'error');
        return;
      }
      try {
        var patchRes = await apiFetch('/api/admin/users/' + encodeURIComponent(uidTarget), {
          method: 'PATCH',
          body: JSON.stringify({
            displayName: uObj.displayName,
            email: uObj.email,
            staffRole: role,
            tier: tier,
            level: lv,
            gems: gems,
            coins: coins
          })
        });
        var updatedAcc = (patchRes && patchRes.user) ? patchRes.user : null;
        if (updatedAcc) {
          Object.assign(uObj, updatedAcc);
          if (updatedAcc.uid === state.currentUser.uid) applyServerUser(updatedAcc);
        }
        persistAll();
        toast('Đã lưu cập nhật tài khoản ' + uObj.displayName + '.', 'success');
        renderAll();
      } catch (err) {
        toast((err && err.message) || 'Không thể lưu cập nhật tài khoản.', 'error');
      }
      return;
    }

    var banBtn = target.closest('[data-admin-ban-user]');
    if (banBtn) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Chỉ quản trị viên mới có quyền khóa tài khoản.', 'error'); return; }
      var bUid = banBtn.getAttribute('data-admin-ban-user');
      var bu = state.users.find(function (u) { return u.uid === bUid; });
      if (bu) {
        var nextBan = !bu.isBanned;
        var applyBan = async function () {
          if (!isHttpOrigin() || !state.authToken) {
            toast('Thao tác khóa tài khoản phải thực hiện qua máy chủ.', 'error');
            return;
          }
          try {
            var banRes = await apiFetch('/api/admin/users/' + encodeURIComponent(bUid), {
              method: 'PATCH',
              body: JSON.stringify({ isBanned: nextBan })
            });
            if (banRes && banRes.user) Object.assign(bu, banRes.user);
            else bu.isBanned = nextBan;
            persistAll();
            toast(bu.isBanned ? 'Đã khóa tài khoản ' + bu.displayName + '.' : 'Đã mở khóa tài khoản ' + bu.displayName + '.', 'success');
            renderAdmin();
          } catch (err) {
            toast((err && err.message) || 'Không thể cập nhật trạng thái khóa.', 'error');
          }
        };
        if (nextBan) {
          openConfirmModal({
            title: 'Khóa tài khoản?',
            message: 'Tài khoản "' + bu.displayName + '" sẽ tạm thời bị khóa quyền truy cập.',
            confirmText: 'Khóa tài khoản',
            danger: true,
            onConfirm: applyBan
          });
        } else {
          await applyBan();
        }
      }
      return;
    }

    var appChar = target.closest('[data-approve-char]');
    if (appChar) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var ac = getChar(appChar.getAttribute('data-approve-char'));
      if (ac) { ac.status = 'published'; ac.visibility = 'public'; persistAll(); toast('Đã duyệt nhân vật.', 'success'); renderAdmin(); }
      return;
    }
    var rejChar = target.closest('[data-reject-char]');
    if (rejChar) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var rc = getChar(rejChar.getAttribute('data-reject-char'));
      if (rc) { rc.status = 'draft'; persistAll(); toast('Đã từ chối nhân vật.', 'success'); renderAdmin(); }
      return;
    }
    var resRep = target.closest('[data-resolve-report]');
    if (resRep) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var rp = state.reports.find(function (r) { return r.id === resRep.getAttribute('data-resolve-report'); });
      if (rp) { rp.status = 'resolved'; persistAll(); renderAdmin(); }
      return;
    }
    var replyTk = target.closest('[data-reply-ticket]');
    if (replyTk) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var tkId = replyTk.getAttribute('data-reply-ticket');
      var tkObj = state.tickets.find(function (t) { return t.id === tkId; });
      var inp = document.querySelector('[data-ticket-reply-input="' + tkId + '"]');
      if (tkObj && inp && inp.value.trim()) {
        tkObj.reply = inp.value.trim();
        tkObj.status = 'resolved';
        persistAll();
        toast('Đã phản hồi yêu cầu hỗ trợ.', 'success');
        renderAdmin();
      }
      return;
    }
    if (target.id === 'admin-refresh-bots-btn' || target.id === 'admin-refresh-mods-btn') {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      syncAdminDataFromServer();
      return;
    }
    var togMod = target.closest('[data-toggle-chat-module]');
    if (togMod) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      var modId = togMod.getAttribute('data-toggle-chat-module');
      var modsList = state.adminChatModules.length ? state.adminChatModules : state.chatModules;
      var modItem = modsList.find(function (m) { return m.id === modId; });
      if (modItem && isHttpOrigin() && state.authToken) {
        try {
          await apiFetch('/api/admin/chat-modules/' + encodeURIComponent(modId), {
            method: 'PATCH',
            body: JSON.stringify({ enabled: !modItem.enabled })
          });
          syncAdminDataFromServer();
        } catch (err) {
          toast(err.message, 'error');
        }
      }
      return;
    }
    var testBot = target.closest('[data-test-bot]');
    if (testBot) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      try {
        var bRes = await apiFetch('/api/admin/bots/' + encodeURIComponent(testBot.getAttribute('data-test-bot')) + '/test', { method: 'POST', body: '{}' });
        toast(bRes.message || 'Kiểm tra Bot thành công!', 'success');
        syncAdminDataFromServer();
      } catch (err) { toast(err.message, 'error'); }
      return;
    }
    var togBot = target.closest('[data-toggle-bot]');
    if (togBot) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      var bot = state.adminBots.find(function (b) { return b.id === togBot.getAttribute('data-toggle-bot'); });
      if (bot) {
        try {
          await apiFetch('/api/admin/bots/' + encodeURIComponent(bot.id), { method: 'PATCH', body: JSON.stringify({ enabled: !bot.enabled }) });
          syncAdminDataFromServer();
        } catch (err) { toast(err.message, 'error'); }
      }
      return;
    }
    if (target.id === 'admin-create-apikey-btn') {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      try {
        var kRes = await apiFetch('/api/admin/api-keys', { method: 'POST', body: JSON.stringify({ name: 'Khóa Sublime ' + new Date().toLocaleTimeString('vi-VN'), scope: 'chat' }) });
        if (kRes.apiKey) {
          openGenericModal('Khóa API mới (chỉ hiện 1 lần)', '<code class="mono break-all">' + escapeHtml(kRes.apiKey) + '</code>');
          syncAdminDataFromServer();
        }
      } catch (err) { toast(err.message, 'error'); }
      return;
    }
    var delKey = target.closest('[data-del-apikey]');
    if (delKey) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      try {
        await apiFetch('/api/admin/api-keys/' + encodeURIComponent(delKey.getAttribute('data-del-apikey')), { method: 'DELETE' });
        syncAdminDataFromServer();
      } catch (err) { toast(err.message, 'error'); }
      return;
    }
    if (target.id === 'admin-add-code-btn') {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var cStr = document.getElementById('admin-new-code-str').value.trim().toUpperCase();
      var cType = document.getElementById('admin-new-code-type').value;
      var cAmt = Math.max(1, Math.floor(Number(document.getElementById('admin-new-code-amt').value) || 50));
      if (!cStr) return;
      try {
        var gcRes = await apiFetch('/api/admin/gift-codes', {
          method: 'POST',
          body: JSON.stringify({ code: cStr, rewardType: cType, amount: cAmt, maxUses: 500 })
        });
        if (gcRes && Array.isArray(gcRes.giftCodes)) state.giftCodes = gcRes.giftCodes;
        persistAll();
        toast('Đã tạo mã quà tặng trên máy chủ.', 'success');
        renderAdmin();
      } catch (err) {
        toast((err && err.message) || 'Không thể tạo mã quà tặng.', 'error');
      }
      return;
    }
    var togCode = target.closest('[data-toggle-code]');
    if (togCode) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var gc = state.giftCodes.find(function (item) { return item.id === togCode.getAttribute('data-toggle-code'); });
      if (gc) {
        try {
          var togRes = await apiFetch('/api/admin/gift-codes/' + encodeURIComponent(gc.id), {
            method: 'PATCH',
            body: JSON.stringify({ active: !gc.active })
          });
          if (togRes && Array.isArray(togRes.giftCodes)) state.giftCodes = togRes.giftCodes;
          persistAll();
          renderAdmin();
        } catch (err) {
          toast((err && err.message) || 'Không thể cập nhật mã.', 'error');
        }
      }
      return;
    }
    if (target.id === 'admin-add-event-btn') {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var evTitle = document.getElementById('admin-ev-title').value.trim();
      var evSub = document.getElementById('admin-ev-sub').value.trim();
      var evReward = document.getElementById('admin-ev-reward').value.trim();
      var evMetric = document.getElementById('admin-ev-metric').value || 'chats';
      var evTarget = Math.max(1, Math.floor(Number(document.getElementById('admin-ev-target').value) || 3));
      var evGems = Math.max(0, Math.floor(Number(document.getElementById('admin-ev-gems').value) || 0));
      var evCoins = Math.max(0, Math.floor(Number(document.getElementById('admin-ev-coins').value) || 0));
      var evEnds = document.getElementById('admin-ev-ends').value || '2027-01-15';
      if (!evTitle) { toast('Vui lòng nhập tên sự kiện.', 'error'); return; }
      try {
        var evAddRes = await apiFetch('/api/admin/events', {
          method: 'POST',
          body: JSON.stringify({
            title: evTitle,
            subtitle: evSub || 'Sự kiện mới từ Ban Quản trị Sublime',
            rewardText: evReward || ('+' + evGems + ' KC · +' + evCoins + ' Xu'),
            metricType: evMetric,
            targetCount: evTarget,
            rewardGems: evGems,
            rewardCoins: evCoins,
            endsAt: evEnds
          })
        });
        if (evAddRes && Array.isArray(evAddRes.events)) state.events = evAddRes.events;
        persistAll();
        toast('Đã đăng sự kiện mới lên Trang chủ!', 'success');
        renderAdmin();
      } catch (err) {
        toast((err && err.message) || 'Không thể đăng sự kiện.', 'error');
      }
      return;
    }
    if (target.id === 'admin-reset-events-btn') {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      try {
        var evRstRes = await apiFetch('/api/admin/events/reset', { method: 'POST', body: '{}' });
        if (evRstRes && Array.isArray(evRstRes.events)) state.events = evRstRes.events;
        state.hiddenEvents = [];
        persistAll();
        toast('Đã khôi phục sự kiện mặc định.', 'success');
        renderAdmin();
      } catch (err) {
        toast((err && err.message) || 'Không thể khôi phục sự kiện.', 'error');
      }
      return;
    }
    var delEvBtn = target.closest('[data-del-event]');
    if (delEvBtn) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var delEvId = delEvBtn.getAttribute('data-del-event');
      openConfirmModal({
        title: 'Xóa sự kiện?',
        message: 'Sự kiện này sẽ bị xóa khỏi Trang chủ.',
        confirmText: 'Xóa sự kiện',
        danger: true,
        onConfirm: async function () {
          try {
            var evDelRes = await apiFetch('/api/admin/events/' + encodeURIComponent(delEvId), { method: 'DELETE' });
            if (evDelRes && Array.isArray(evDelRes.events)) state.events = evDelRes.events;
            else state.events = (state.events || []).filter(function (ev) { return ev.id !== delEvId; });
            persistAll();
            toast('Đã xóa sự kiện.', 'success');
            renderAll();
          } catch (err) {
            toast((err && err.message) || 'Không thể xóa sự kiện.', 'error');
          }
        }
      });
      return;
    }

    // --- Universal Confirmed Delete Handlers ---
    var delCharBtn = target.closest('[data-del-char]');
    if (delCharBtn) {
      var dCharId = delCharBtn.getAttribute('data-del-char');
      var dChar = getChar(dCharId);
      if (!dChar) return;
      openConfirmModal({
        title: 'Xóa nhân vật?',
        message: 'Bạn có chắc muốn xóa nhân vật "' + dChar.name + '"? Hành động này không thể hoàn tác.',
        confirmText: 'Xóa vĩnh viễn',
        danger: true,
        onConfirm: function () {
          deleteCharacterById(dChar.id);
        }
      });
      return;
    }

    var delSavedBtn = target.closest('[data-del-saved]');
    if (delSavedBtn) {
      var sId = delSavedBtn.getAttribute('data-del-saved');
      state.saves = state.saves.filter(function (id) { return id !== sId; });
      persistAll();
      toast('Đã xóa khỏi danh sách đã lưu.', 'success');
      renderProfile();
      return;
    }

    var delForumBtn = target.closest('[data-del-forum]');
    if (delForumBtn) {
      var fId = delForumBtn.getAttribute('data-del-forum');
      var fPost = state.forumPosts.find(function (p) { return p.id === fId; });
      if (!fPost) return;
      openConfirmModal({
        title: 'Xóa bài viết?',
        message: 'Xóa bài viết "' + fPost.title + '" khỏi diễn đàn?',
        confirmText: 'Xóa bài viết',
        danger: true,
        onConfirm: function () {
          state.forumPosts = state.forumPosts.filter(function (p) { return p.id !== fId; });
          persistAll();
          toast('Đã xóa bài viết.', 'success');
          renderExplore();
        }
      });
      return;
    }

    var delCoupleBtn = target.closest('[data-del-couple]');
    if (delCoupleBtn) {
      var cpId = delCoupleBtn.getAttribute('data-del-couple');
      openConfirmModal({
        title: 'Xóa cặp đôi?',
        message: 'Bạn có chắc muốn xóa cặp đôi này?',
        confirmText: 'Xóa',
        danger: true,
        onConfirm: function () {
          state.couples = state.couples.filter(function (cp) { return cp.id !== cpId; });
          persistAll();
          toast('Đã xóa cặp đôi.', 'success');
          renderExplore();
        }
      });
      return;
    }

    var delCommentBtn = target.closest('[data-del-comment]');
    if (delCommentBtn) {
      var cmChar = getChar(state.activeCharId);
      var cmIdx = Number(delCommentBtn.getAttribute('data-del-comment'));
      if (cmChar && Array.isArray(cmChar.comments) && cmIdx >= 0 && cmIdx < cmChar.comments.length) {
        openConfirmModal({
          title: 'Xóa bình luận?',
          message: 'Bạn có chắc muốn xóa bình luận này?',
          confirmText: 'Xóa',
          danger: true,
          onConfirm: function () {
            cmChar.comments.splice(cmIdx, 1);
            persistAll();
            toast('Đã xóa bình luận.', 'success');
            renderCharacterDetail();
          }
        });
      }
      return;
    }

    var delBotChatBtn = target.closest('[data-del-bot-chat]');
    if (delBotChatBtn) {
      var bcId = delBotChatBtn.getAttribute('data-del-bot-chat');
      var bcChar = getChar(bcId);
      openConfirmModal({
        title: 'Xóa cuộc trò chuyện AI?',
        message: 'Xóa toàn bộ lịch sử trò chuyện với "' + (bcChar ? bcChar.name : 'nhân vật này') + '"?',
        confirmText: 'Xóa lịch sử',
        danger: true,
        onConfirm: function () {
          delete state.chats[bcId];
          persistAll();
          toast('Đã xóa lịch sử trò chuyện AI.', 'success');
          renderAll();
        }
      });
      return;
    }

    var delChatMsgBtn = target.closest('[data-del-chat-msg]');
    if (delChatMsgBtn) {
      var chChar = getChar(state.activeCharId);
      var chIdx = Number(delChatMsgBtn.getAttribute('data-del-chat-msg'));
      if (chChar && Array.isArray(state.chats[chChar.id]) && chIdx >= 0 && chIdx < state.chats[chChar.id].length) {
        state.chats[chChar.id].splice(chIdx, 1);
        persistAll();
        toast('Đã xóa tin nhắn.', 'success');
        renderChatRoom();
      }
      return;
    }

    var delDmBtn = target.closest('[data-del-dm]') || (target.id === 'dm-delete-btn' ? target : null);
    if (delDmBtn) {
      var dmDelId = delDmBtn.getAttribute('data-del-dm') || state.activeDmId;
      var dmDelObj = state.dms.find(function (d) { return d.id === dmDelId; });
      if (!dmDelObj) return;
      openConfirmModal({
        title: 'Xóa cuộc trò chuyện?',
        message: 'Xóa toàn bộ tin nhắn với "' + dmDelObj.peerName + '"?',
        confirmText: 'Xóa hội thoại',
        danger: true,
        onConfirm: function () {
          state.dms = state.dms.filter(function (d) { return d.id !== dmDelId; });
          if (state.activeDmId === dmDelId) {
            state.activeDmId = state.dms[0] ? state.dms[0].id : null;
            state.mobileThreadOpen = false;
          }
          persistAll();
          toast('Đã xóa cuộc trò chuyện.', 'success');
          renderAll();
        }
      });
      return;
    }

    var delDmMsgBtn = target.closest('[data-del-dm-msg]');
    if (delDmMsgBtn) {
      var curDm = state.dms.find(function (d) { return d.id === state.activeDmId; });
      var dmMsgIdx = Number(delDmMsgBtn.getAttribute('data-del-dm-msg'));
      if (curDm && Array.isArray(curDm.messages) && dmMsgIdx >= 0 && dmMsgIdx < curDm.messages.length) {
        curDm.messages.splice(dmMsgIdx, 1);
        persistAll();
        toast('Đã xóa tin nhắn.', 'success');
        renderMessages();
      }
      return;
    }

    var delGrpBtn = target.closest('[data-del-group]') || (target.id === 'group-delete-btn' ? target : null);
    if (delGrpBtn) {
      var grpDelId = delGrpBtn.getAttribute('data-del-group') || state.activeGroupId;
      var grpDelObj = state.groups.find(function (g) { return g.id === grpDelId; });
      if (!grpDelObj) return;
      openConfirmModal({
        title: 'Xóa nhóm chat?',
        message: 'Xóa nhóm "' + grpDelObj.name + '" cùng toàn bộ tin nhắn?',
        confirmText: 'Xóa nhóm',
        danger: true,
        onConfirm: function () {
          state.groups = state.groups.filter(function (g) { return g.id !== grpDelId; });
          if (state.activeGroupId === grpDelId) {
            state.activeGroupId = state.groups[0] ? state.groups[0].id : null;
            state.mobileThreadOpen = false;
          }
          persistAll();
          toast('Đã xóa nhóm chat.', 'success');
          renderMessages();
        }
      });
      return;
    }

    var delGrpMsgBtn = target.closest('[data-del-group-msg]');
    if (delGrpMsgBtn) {
      var curGrp = state.groups.find(function (g) { return g.id === state.activeGroupId; });
      var gMsgIdx = Number(delGrpMsgBtn.getAttribute('data-del-group-msg'));
      if (curGrp && Array.isArray(curGrp.messages) && gMsgIdx >= 0 && gMsgIdx < curGrp.messages.length) {
        curGrp.messages.splice(gMsgIdx, 1);
        persistAll();
        toast('Đã xóa tin nhắn.', 'success');
        renderMessages();
      }
      return;
    }

    var delNotifBtn = target.closest('[data-del-notif]');
    if (delNotifBtn) {
      var nfId = delNotifBtn.getAttribute('data-del-notif');
      state.notifications = state.notifications.filter(function (n) { return n.id !== nfId; });
      persistAll();
      toast('Đã xóa thông báo.', 'success');
      renderAll();
      return;
    }

    if (target.id === 'clear-all-notifs-btn') {
      openConfirmModal({
        title: 'Xóa tất cả thông báo?',
        message: 'Toàn bộ thông báo hiện có sẽ bị xóa sạch.',
        confirmText: 'Xóa tất cả',
        danger: true,
        onConfirm: function () {
          state.notifications = [];
          persistAll();
          toast('Đã xóa tất cả thông báo.', 'success');
          renderAll();
        }
      });
      return;
    }

    var delTxBtn = target.closest('[data-del-tx]');
    if (delTxBtn) {
      var txIdxDel = Number(delTxBtn.getAttribute('data-del-tx'));
      if (txIdxDel >= 0 && txIdxDel < state.transactions.length) {
        state.transactions.splice(txIdxDel, 1);
        persistAll();
        toast('Đã xóa giao dịch.', 'success');
        renderProfile();
      }
      return;
    }

    if (target.id === 'clear-all-tx-btn') {
      openConfirmModal({
        title: 'Xóa toàn bộ lịch sử giao dịch?',
        message: 'Hành động này không thể hoàn tác.',
        confirmText: 'Xóa tất cả',
        danger: true,
        onConfirm: function () {
          state.transactions = [];
          persistAll();
          toast('Đã xóa lịch sử giao dịch.', 'success');
          renderProfile();
        }
      });
      return;
    }

    var delTicketBtn = target.closest('[data-del-ticket]');
    if (delTicketBtn) {
      var tDelId = delTicketBtn.getAttribute('data-del-ticket');
      openConfirmModal({
        title: 'Xóa yêu cầu hỗ trợ?',
        message: 'Bạn có chắc muốn xóa yêu cầu hỗ trợ này?',
        confirmText: 'Xóa',
        danger: true,
        onConfirm: function () {
          state.tickets = state.tickets.filter(function (t) { return t.id !== tDelId; });
          persistAll();
          toast('Đã xóa yêu cầu hỗ trợ.', 'success');
          renderAll();
        }
      });
      return;
    }

    var delReportBtn = target.closest('[data-del-report]');
    if (delReportBtn) {
      var rDelId = delReportBtn.getAttribute('data-del-report');
      openConfirmModal({
        title: 'Xóa báo cáo?',
        message: 'Bạn có chắc muốn xóa báo cáo vi phạm này?',
        confirmText: 'Xóa',
        danger: true,
        onConfirm: function () {
          state.reports = state.reports.filter(function (r) { return r.id !== rDelId; });
          persistAll();
          toast('Đã xóa báo cáo.', 'success');
          renderAdmin();
        }
      });
      return;
    }

    var delCodeBtn = target.closest('[data-del-code]');
    if (delCodeBtn) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var gcDelId = delCodeBtn.getAttribute('data-del-code');
      openConfirmModal({
        title: 'Xóa mã quà tặng?',
        message: 'Mã quà tặng này sẽ bị xóa khỏi danh sách.',
        confirmText: 'Xóa',
        danger: true,
        onConfirm: async function () {
          try {
            var gcDelRes = await apiFetch('/api/admin/gift-codes/' + encodeURIComponent(gcDelId), { method: 'DELETE' });
            if (gcDelRes && Array.isArray(gcDelRes.giftCodes)) state.giftCodes = gcDelRes.giftCodes;
            else state.giftCodes = state.giftCodes.filter(function (g) { return g.id !== gcDelId; });
            persistAll();
            toast('Đã xóa mã quà tặng.', 'success');
            renderAdmin();
          } catch (err) {
            toast((err && err.message) || 'Không thể xóa mã quà tặng.', 'error');
          }
        }
      });
      return;
    }

    var adminDelUserBtn = target.closest('[data-admin-del-user]');
    if (adminDelUserBtn) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) { toast('Bạn không có quyền quản trị.', 'error'); return; }
      var duId = adminDelUserBtn.getAttribute('data-admin-del-user');
      var du = state.users.find(function (u) { return u.uid === duId; });
      if (!du || du.uid === state.currentUser.uid || du.staffRole === 'owner') return;
      openConfirmModal({
        title: 'Xóa tài khoản?',
        message: 'Xóa tài khoản "' + du.displayName + '" khỏi danh sách quản trị?',
        confirmText: 'Xóa tài khoản',
        danger: true,
        onConfirm: async function () {
          try {
            await apiFetch('/api/admin/users/' + encodeURIComponent(duId), { method: 'DELETE' });
            state.users = state.users.filter(function (u) { return u.uid !== duId; });
            persistAll();
            toast('Đã xóa tài khoản ' + du.displayName + '.', 'success');
            renderAdmin();
          } catch (err) {
            toast((err && err.message) || 'Không thể xóa tài khoản.', 'error');
          }
        }
      });
      return;
    }

    // --- Mobile Menu, Shop & Mission Delete Handlers ---
    if (target.closest('#mobile-menu-btn')) {
      openModal('mobile-menu-modal');
      return;
    }
    var mNavBtn = target.closest('[data-mobile-nav]');
    if (mNavBtn) {
      closeModal('mobile-menu-modal');
      navigate(mNavBtn.getAttribute('data-mobile-nav'));
      return;
    }
    if (target.closest('#mobile-menu-levels-btn')) {
      closeModal('mobile-menu-modal');
      openLevelsModal();
      return;
    }
    var sTabBtn = target.closest('[data-shop-tab]');
    if (sTabBtn) {
      state.shopTab = sTabBtn.getAttribute('data-shop-tab');
      renderShop();
      return;
    }
    var copyTextBtn = target.closest('[data-copy-text]');
    if (copyTextBtn) {
      var valToCopy = copyTextBtn.getAttribute('data-copy-text') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(valToCopy).then(function () {
          toast('Đã sao chép: ' + valToCopy, 'success');
        }).catch(function () {
          toast('Không thể tự sao chép, vui lòng copy thủ công: ' + valToCopy, 'error');
        });
      } else {
        toast('Vui lòng copy thủ công: ' + valToCopy, 'error');
      }
      return;
    }
    var approveVipBtn = target.closest('[data-approve-vip-order]');
    if (approveVipBtn) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) return;
      var appOrderId = approveVipBtn.getAttribute('data-approve-vip-order');
      openConfirmModal({
        title: 'Xác nhận đã nhận tiền (₫)?',
        message: 'Chỉ bấm duyệt sau khi bạn đã kiểm tra tài khoản ngân hàng nhận đúng số tiền và nội dung chuyển khoản.',
        confirmText: 'Duyệt & mở VIP',
        onConfirm: async function () {
          try {
            var res = await apiFetch('/api/admin/vip-orders/' + encodeURIComponent(appOrderId) + '/approve', {
              method: 'POST',
              body: JSON.stringify({})
            });
            if (res && res.order) {
              var idx = state.adminVipOrders.findIndex(function (x) { return x.id === res.order.id; });
              if (idx !== -1) state.adminVipOrders[idx] = res.order;
            }
            if (res && res.user && res.user.email === state.currentUser.email) {
              applyServerUser(res.user);
            }
            toast('Đã duyệt đơn và nâng cấp VIP cho người mua.', 'success');
            renderAdmin();
          } catch (err) {
            toast((err && err.message) || 'Không thể duyệt đơn VIP.', 'error');
          }
        }
      });
      return;
    }
    var rejectVipBtn = target.closest('[data-reject-vip-order]');
    if (rejectVipBtn) {
      if (isOffline()) { toast('Đang ngoại tuyến. Thao tác Quản trị cần kết nối mạng.', 'error'); return; }
      if (!isAdminCaller()) return;
      var rejOrderId = rejectVipBtn.getAttribute('data-reject-vip-order');
      openConfirmModal({
        title: 'Từ chối đơn VIP này?',
        message: 'Đơn sẽ chuyển sang trạng thái Đã từ chối và không mở quyền VIP.',
        confirmText: 'Từ chối',
        danger: true,
        onConfirm: async function () {
          try {
            var res = await apiFetch('/api/admin/vip-orders/' + encodeURIComponent(rejOrderId) + '/reject', {
              method: 'POST',
              body: JSON.stringify({ adminNote: 'Chưa nhận được chuyển khoản hợp lệ.' })
            });
            if (res && res.order) {
              var idx = state.adminVipOrders.findIndex(function (x) { return x.id === res.order.id; });
              if (idx !== -1) state.adminVipOrders[idx] = res.order;
            }
            toast('Đã từ chối đơn VIP.', 'success');
            renderAdmin();
          } catch (err) {
            toast((err && err.message) || 'Không thể từ chối đơn VIP.', 'error');
          }
        }
      });
      return;
    }
    var buyShopBtn = target.closest('[data-buy-shop]');
    if (buyShopBtn) {
      if (isOffline()) {
        toast('Đang ngoại tuyến. Mua sắm và quy đổi Xu / Kim cương cần kết nối mạng.', 'error');
        return;
      }
      var shopItem = SHOP_CATALOG.find(function (it) { return it.id === buyShopBtn.getAttribute('data-buy-shop'); });
      if (!shopItem) return;
      if (shopItem.priceCurrency === 'vnd') {
        openVipCheckoutModal(shopItem);
        return;
      }
      if (isHttpOrigin()) {
        if (!requireServerWalletSession('mua hoặc quy đổi tại Cửa hàng')) return;
        try {
          var buyRes = await apiFetch('/api/wallet/shop-buy', {
            method: 'POST',
            body: JSON.stringify({ itemId: shopItem.id })
          });
          if (buyRes && buyRes.user) {
            applyServerUser(buyRes.user);
            addTransaction(shopItem.priceCurrency, 'spend', -shopItem.price, 'Cửa hàng: ' + shopItem.name);
            if (shopItem.category === 'exchange' && shopItem.grantCurrency) {
              addTransaction(shopItem.grantCurrency, 'reward', shopItem.grantAmount, 'Quy đổi tại Cửa hàng: ' + shopItem.name);
            }
            playUiSound('reward');
            persistAll();
            toast('Đã hoàn tất: ' + shopItem.name + '!', 'success');
            renderAll();
          }
        } catch (err) {
          toast((err && err.message) || 'Không thể thực hiện giao dịch.', 'error');
        }
        return;
      }
      var curBal = Number(state.currentUser[shopItem.priceCurrency] || 0);
      var unitName = shopItem.priceCurrency === 'gems' ? 'Kim cương' : 'Xu';
      if (curBal < shopItem.price) {
        toast('Không đủ ' + unitName + ' (cần ' + formatNumber(shopItem.price) + ' ' + unitName + ').', 'error');
        return;
      }
      state.currentUser[shopItem.priceCurrency] = curBal - shopItem.price;
      addTransaction(shopItem.priceCurrency, 'spend', -shopItem.price, 'Cửa hàng: ' + shopItem.name);
      if (shopItem.category === 'exchange' && shopItem.grantCurrency) {
        state.currentUser[shopItem.grantCurrency] = Number(state.currentUser[shopItem.grantCurrency] || 0) + shopItem.grantAmount;
        addTransaction(shopItem.grantCurrency, 'reward', shopItem.grantAmount, 'Quy đổi tại Cửa hàng: ' + shopItem.name);
      } else {
        if (shopItem.grantTier) state.currentUser.tier = shopItem.grantTier;
        if (shopItem.badge) {
          if (!Array.isArray(state.currentUser.badges)) state.currentUser.badges = ['Thành viên mới'];
          if (state.currentUser.badges.indexOf(shopItem.badge) === -1) state.currentUser.badges.push(shopItem.badge);
        }
        var existingInv = state.inventory.find(function (x) { return x.itemId === shopItem.id; });
        if (existingInv) {
          existingInv.qty = (existingInv.qty || 1) + 1;
        } else {
          state.inventory.unshift({
            id: uid('inv'),
            itemId: shopItem.id,
            name: shopItem.name,
            desc: shopItem.desc,
            qty: 1,
            acquiredAt: new Date().toISOString().slice(0, 10)
          });
        }
      }
      awardXp(15);
      playUiSound('reward');
      persistAll();
      toast('Đã hoàn tất: ' + shopItem.name + '!', 'success');
      renderAll();
      return;
    }
    var selPersonaBtn = target.closest('[data-select-persona]');
    if (selPersonaBtn) {
      state.activePersonaId = selPersonaBtn.getAttribute('data-select-persona') || '';
      persistAll();
      renderChatRoom();
      openPersonasModal();
      return;
    }
    var delPersonaBtn = target.closest('[data-del-persona]');
    if (delPersonaBtn) {
      var prsId = delPersonaBtn.getAttribute('data-del-persona');
      openConfirmModal({
        title: 'Xóa hồ sơ nhập vai?',
        message: 'Bạn có chắc muốn xóa hồ sơ này?',
        confirmText: 'Xóa',
        danger: true,
        onConfirm: function () {
          state.personas = (state.personas || []).filter(function (p) { return p.id !== prsId; });
          if (state.activePersonaId === prsId) state.activePersonaId = '';
          persistAll();
          toast('Đã xóa hồ sơ nhập vai.', 'success');
          renderChatRoom();
          openPersonasModal();
        }
      });
      return;
    }
    var delDiaryBtn = target.closest('[data-del-diary]');
    if (delDiaryBtn) {
      var dyId = delDiaryBtn.getAttribute('data-del-diary');
      var dyChar = getChar(state.activeCharId) || state.characters[0];
      if (dyChar && Array.isArray(state.diaries[dyChar.id])) {
        state.diaries[dyChar.id] = state.diaries[dyChar.id].filter(function (d) { return d.id !== dyId; });
        persistAll();
        toast('Đã xóa ghi chú nhật ký.', 'success');
        openCharacterDiary();
      }
      return;
    }
    var useInvBtn = target.closest('[data-use-inv]');
    if (useInvBtn) {
      if (isOffline()) {
        toast('Đang ngoại tuyến. Sử dụng vật phẩm nhận thưởng cần kết nối mạng.', 'error');
        return;
      }
      var useInvId = useInvBtn.getAttribute('data-use-inv');
      var invObj = (state.inventory || []).find(function (x) { return x.id === useInvId; });
      if (!invObj) return;
      if (invObj.itemId === 'it-coffee' || invObj.itemId === 'it-rose') {
        var affAdd = invObj.itemId === 'it-rose' ? 35 : 20;
        var targetChars = state.characters.slice(0, 8);
        openGenericModal(
          'Chọn nhân vật để tặng ' + invObj.name,
          '<div class="stack-sm">' +
          targetChars.map(function (ch) {
            return '<div class="card-soft row-between"><strong>' + escapeHtml(ch.name) + '</strong>' +
              '<button type="button" class="btn btn-primary btn-sm" data-apply-gift-inv="' + escapeHtml(invObj.id) + '" data-gift-char="' + escapeHtml(ch.id) + '">Tặng (+' + affAdd + ')</button></div>';
          }).join('') +
          '</div>'
        );
        return;
      }
      if (isHttpOrigin()) {
        if (!requireServerWalletSession('sử dụng vật phẩm')) return;
        try {
          var invRes = await apiFetch('/api/wallet/inventory-use', {
            method: 'POST',
            body: JSON.stringify({ invId: invObj.id })
          });
          if (invRes && invRes.user) {
            applyServerUser(invRes.user);
            if (invRes.winGems) addTransaction('gems', 'reward', invRes.winGems, 'Mở Hộp quà Bí ẩn');
            if (invRes.winCoins) addTransaction('coins', 'reward', invRes.winCoins, 'Mở Hộp quà Bí ẩn');
            playUiSound('reward');
            toast(invRes.message || 'Đã sử dụng vật phẩm!', 'success');
            renderAll();
          }
        } catch (err) {
          toast((err && err.message) || 'Không thể sử dụng vật phẩm.', 'error');
        }
        return;
      }
      var consumeOne = function () {
        invObj.qty = (invObj.qty || 1) - 1;
        if (invObj.qty <= 0) state.inventory = state.inventory.filter(function (x) { return x.id !== invObj.id; });
      };
      if (invObj.itemId === 'it-xp-boost') {
        consumeOne();
        state.xpBoostCharges = (state.xpBoostCharges || 0) + 10;
        persistAll();
        playUiSound('reward');
        toast('Đã kích hoạt Vé tăng tốc ×2 XP cho 10 lượt nhận XP tiếp theo!', 'success');
        renderAll();
      } else if (invObj.itemId === 'it-gift-box') {
        consumeOne();
        var winGems = Math.random() < 0.45 ? (15 + Math.floor(Math.random() * 25)) : 0;
        var winCoins = winGems ? 80 : (120 + Math.floor(Math.random() * 140));
        if (winGems) {
          state.currentUser.gems = (state.currentUser.gems || 0) + winGems;
          addTransaction('gems', 'reward', winGems, 'Mở Hộp quà Bí ẩn');
        }
        state.currentUser.coins = (state.currentUser.coins || 0) + winCoins;
        addTransaction('coins', 'reward', winCoins, 'Mở Hộp quà Bí ẩn');
        awardXp(20);
        persistAll();
        playUiSound('reward');
        toast('Mở Hộp quà Bí ẩn nhận ' + (winGems ? '+' + winGems + ' KC và ' : '') + '+' + winCoins + ' Xu!', 'success');
        renderAll();
      } else {
        if (!Array.isArray(state.currentUser.badges)) state.currentUser.badges = ['Thành viên mới'];
        var badgeLabel = invObj.name.replace('Khung hồ sơ ', 'Khung ');
        if (state.currentUser.badges.indexOf(badgeLabel) === -1) state.currentUser.badges.push(badgeLabel);
        persistAll();
        toast('Đã gắn "' + badgeLabel + '" lên hồ sơ cá nhân!', 'success');
        renderProfile();
      }
      return;
    }
    var applyGiftBtn = target.closest('[data-apply-gift-inv]');
    if (applyGiftBtn) {
      if (isOffline()) {
        toast('Đang ngoại tuyến. Tặng quà từ túi đồ cần kết nối mạng.', 'error');
        return;
      }
      var gInvId = applyGiftBtn.getAttribute('data-apply-gift-inv');
      var gCharId = applyGiftBtn.getAttribute('data-gift-char');
      var gInv = (state.inventory || []).find(function (x) { return x.id === gInvId; });
      var gChar = getChar(gCharId);
      if (gInv && gChar) {
        var gDelta = gInv.itemId === 'it-rose' ? 35 : 20;
        if (isHttpOrigin()) {
          if (!requireServerWalletSession('tặng quà từ túi đồ')) return;
          try {
            var gUseRes = await apiFetch('/api/wallet/inventory-use', {
              method: 'POST',
              body: JSON.stringify({ invId: gInvId })
            });
            if (gUseRes && gUseRes.user) {
              applyServerUser(gUseRes.user);
              bumpAffection(gChar.id, gUseRes.affectionDelta || gDelta);
              persistAll();
              closeModal('generic-modal');
              playUiSound('reward');
              toast('Đã tặng ' + gInv.name + ' cho ' + gChar.name + ' (+' + (gUseRes.affectionDelta || gDelta) + ' thiện cảm)!', 'success');
              renderShop();
            }
          } catch (err) {
            toast((err && err.message) || 'Không thể sử dụng vật phẩm.', 'error');
          }
          return;
        }
        bumpAffection(gChar.id, gDelta);
        gInv.qty = (gInv.qty || 1) - 1;
        if (gInv.qty <= 0) state.inventory = state.inventory.filter(function (x) { return x.id !== gInv.id; });
        persistAll();
        closeModal('generic-modal');
        playUiSound('reward');
        toast('Đã tặng ' + gInv.name + ' cho ' + gChar.name + ' (+' + gDelta + ' thiện cảm)!', 'success');
        renderShop();
      }
      return;
    }
    var delInvBtn = target.closest('[data-del-inv]');
    if (delInvBtn) {
      var invId = delInvBtn.getAttribute('data-del-inv');
      openConfirmModal({
        title: 'Xóa vật phẩm?',
        message: 'Xóa vật phẩm này khỏi túi đồ của bạn?',
        confirmText: 'Xóa',
        danger: true,
        onConfirm: function () {
          state.inventory = state.inventory.filter(function (x) { return x.id !== invId; });
          persistAll();
          toast('Đã xóa vật phẩm khỏi túi đồ.', 'success');
          renderShop();
        }
      });
      return;
    }
    var delMissionBtn = target.closest('[data-del-mission]');
    if (delMissionBtn) {
      var msId = delMissionBtn.getAttribute('data-del-mission');
      openConfirmModal({
        title: 'Xóa nhiệm vụ?',
        message: 'Xóa nhiệm vụ này khỏi danh sách?',
        confirmText: 'Xóa',
        danger: true,
        onConfirm: function () {
          state.missions = state.missions.filter(function (m) { return m.id !== msId; });
          persistAll();
          toast('Đã xóa nhiệm vụ.', 'success');
          renderMissions();
        }
      });
      return;
    }
    if (target.closest('#reset-missions-btn')) {
      state.missions = SEED_MISSIONS.map(function (m) { return Object.assign({}, m); });
      persistAll();
      toast('Đã khôi phục nhiệm vụ mặc định.', 'success');
      renderMissions();
      return;
    }
    if (target.closest('#mobile-sound-toggle-btn')) {
      state.soundMuted = !state.soundMuted;
      persistAll();
      renderTopAndSidebar();
      toast(state.soundMuted ? 'Đã tắt âm thanh giao diện.' : 'Đã bật âm thanh giao diện.', 'success');
      return;
    }
    if (target.closest('#chat-tools-open-btn')) {
      openChatToolsDrawer();
      return;
    }
    if (target.closest('#chat-tools-close-btn') || target.id === 'chat-tools-drawer') {
      closeChatToolsDrawer();
      return;
    }
    if (target.closest('.drawer-action')) {
      closeChatToolsDrawer();
    }
    var detailTabBtn = target.closest('[data-detail-tab]');
    if (detailTabBtn) {
      state.detailTab = detailTabBtn.getAttribute('data-detail-tab');
      renderCharacterDetail();
      return;
    }

    // Profile Games Hub actions
    var gameBackBtn = target.closest('[data-game-back]');
    if (gameBackBtn) {
      stopAllProfileGameTimers();
      profileGames.mobilePlaying = false;
      renderProfileGames();
      return;
    }

    var gamePickBtn = target.closest('[data-select-game]');
    if (gamePickBtn) {
      var nextGameId = gamePickBtn.getAttribute('data-select-game') || 'rps';
      if (nextGameId !== 'library3am') {
        stopAllProfileGameTimers();
      } else if (window.SublimeLib3am) {
        window.SublimeLib3am.enterLandscape();
      }
      profileGames.activeGame = nextGameId;
      profileGames.mobilePlaying = true;
      renderProfileGames();
      if (nextGameId === 'library3am' && window.SublimeLib3am) {
        window.SublimeLib3am.enterLandscape();
      }
      return;
    }

    var libStartBtn = target.closest('[data-lib3am-start]');
    if (libStartBtn) {
      if (window.SublimeLib3am) {
        window.SublimeLib3am.startLevel(Number(libStartBtn.getAttribute('data-lib3am-start')) || 1);
      }
      return;
    }

    var libActBtn = target.closest('[data-lib3am-action]');
    if (libActBtn) {
      var lAct = libActBtn.getAttribute('data-lib3am-action');
      if (window.SublimeLib3am) {
        window.SublimeLib3am.handleAction(lAct);
      }
      return;
    }

    var rpsPickBtn = target.closest('[data-rps-pick]');
    if (rpsPickBtn) {
      var pick = rpsPickBtn.getAttribute('data-rps-pick');
      var rg = profileGames.rps;
      var shortMap = { rock: 'Búa', paper: 'Bao', scissors: 'Kéo' };
      if (rg.opponent !== 'p2') {
        rg.p1Pick = pick;
        rg.p2Pick = rpsPickCounter(pick);
        rg.scores.p2++;
        rg.lastRound = { p1: rg.p1Pick, p2: rg.p2Pick, winner: 'p2', text: 'Máy đọc vị hoàn toàn — bạn thua ván này!' };
        rg.history.unshift(shortMap[rg.p1Pick] + ' vs ' + shortMap[rg.p2Pick]);
        if (rg.history.length > 5) rg.history.length = 5;
        rg.phase = 'reveal';
        renderProfileGames();
        return;
      }
      if (rg.phase === 'p1') {
        rg.p1Pick = pick;
        rg.phase = 'handoff';
        renderProfileGames();
      } else if (rg.phase === 'p2') {
        rg.p2Pick = pick;
        var winSide = rpsJudge(rg.p1Pick, rg.p2Pick);
        if (winSide === 'p1') rg.scores.p1++;
        else if (winSide === 'p2') rg.scores.p2++;
        else rg.scores.draw++;
        var resText = winSide === 'p1' ? 'Người chơi 1 thắng ván này!' : winSide === 'p2' ? 'Người chơi 2 thắng ván này!' : 'Hòa nhau!';
        rg.lastRound = { p1: rg.p1Pick, p2: rg.p2Pick, winner: winSide, text: resText };
        rg.history.unshift(shortMap[rg.p1Pick] + ' vs ' + shortMap[rg.p2Pick]);
        if (rg.history.length > 5) rg.history.length = 5;
        rg.phase = 'reveal';
        renderProfileGames();
      }
      return;
    }

    var rpsActBtn = target.closest('[data-rps-action]');
    if (rpsActBtn) {
      var rAct = rpsActBtn.getAttribute('data-rps-action');
      if (rAct === 'ready-p2') {
        profileGames.rps.phase = 'p2';
      } else if (rAct === 'next') {
        profileGames.rps.phase = 'p1';
        profileGames.rps.p1Pick = null;
        profileGames.rps.p2Pick = null;
      } else if (rAct === 'reset') {
        rpsResetMatch();
      }
      renderProfileGames();
      return;
    }

    var wcActBtn = target.closest('[data-wc-action]');
    if (wcActBtn) {
      var wAct = wcActBtn.getAttribute('data-wc-action');
      var wcObj = profileGames.wordchain;
      if (wAct === 'reset') {
        wcResetGame();
      } else if (wAct === 'hint' && wcObj.status === 'playing' && wcObj.mode === 'p2') {
        var usedLookup = {};
        wcObj.usedWords.forEach(function (u) { usedLookup[u] = true; });
        var hints = wcFindFollowUps(wcLastSyl(wcObj.currentWord), usedLookup);
        wcObj.hintWord = hints.length ? hints[0] : 'Từ điển gợi ý chưa có từ bắt đầu bằng “' + wcLastSyl(wcObj.currentWord) + '”.';
      } else if (wAct === 'giveup' && wcObj.status === 'playing') {
        wcObj.status = 'lost';
        wcObj.errorMsg = wcObj.mode === 'ai'
          ? 'Bạn đã chịu thua ở chuỗi ' + wcObj.usedWords.length + ' từ — Máy thắng!'
          : (wcObj.turn === 'p1' ? 'Người chơi 1 bỏ cuộc — Người chơi 2 thắng!' : 'Người chơi 2 bỏ cuộc — Người chơi 1 thắng!');
      }
      renderProfileGames();
      return;
    }

    var chessSqBtn = target.closest('[data-chess-sq]');
    if (chessSqBtn) {
      ensureProfileGamesInitialized();
      var cs = profileGames.chess;
      if (cs.status !== 'playing' || cs.promotionPending) return;
      if (cs.mode === 'ai' && cs.turn === 'b') return;
      var coords = chessSqBtn.getAttribute('data-chess-sq').split(',');
      var rIdx = Number(coords[0]);
      var cIdx = Number(coords[1]);
      var matchedMv = (cs.legalForSelected || []).find(function (m) { return m.toR === rIdx && m.toC === cIdx; });
      if (matchedMv) {
        if (matchedMv.needsPromoChoice) {
          cs.promotionPending = matchedMv;
          renderProfileGames();
          return;
        }
        executeChessMove(cs, matchedMv);
        renderProfileGames();
        if (cs.status === 'playing' && cs.mode === 'ai' && cs.turn === 'b') {
          if (cs.aiTimer) clearTimeout(cs.aiTimer);
          cs.aiTimer = setTimeout(function () {
            if (profileGames.chess !== cs || cs.status !== 'playing' || cs.turn !== 'b') return;
            var aiMv = pickChessAiMove(cs);
            if (aiMv) executeChessMove(cs, aiMv);
            renderProfileGames();
          }, 90);
        }
        return;
      }
      var clickedSq = cs.board[rIdx][cIdx];
      if (clickedSq && clickedSq[0] === cs.turn) {
        cs.selected = { r: rIdx, c: cIdx };
        var allLegal = generateLegalMovesForColor(cs.board, cs.turn, cs.castling, cs.enPassant);
        cs.legalForSelected = allLegal.filter(function (m) { return m.fromR === rIdx && m.fromC === cIdx; });
      } else {
        cs.selected = null;
        cs.legalForSelected = [];
      }
      renderProfileGames();
      return;
    }

    var promoBtn = target.closest('[data-chess-promo]');
    if (promoBtn) {
      ensureProfileGamesInitialized();
      var cps = profileGames.chess;
      if (!cps.promotionPending) return;
      var chosenPromo = promoBtn.getAttribute('data-chess-promo') || 'Q';
      var finalMv = Object.assign({}, cps.promotionPending, { promo: chosenPromo, needsPromoChoice: false });
      executeChessMove(cps, finalMv);
      renderProfileGames();
      if (cps.status === 'playing' && cps.mode === 'ai' && cps.turn === 'b') {
        if (cps.aiTimer) clearTimeout(cps.aiTimer);
        cps.aiTimer = setTimeout(function () {
          if (profileGames.chess !== cps || cps.status !== 'playing' || cps.turn !== 'b') return;
          var aiMv = pickChessAiMove(cps);
          if (aiMv) executeChessMove(cps, aiMv);
          renderProfileGames();
        }, 90);
      }
      return;
    }

    var chessActBtn = target.closest('[data-chess-action]');
    if (chessActBtn) {
      ensureProfileGamesInitialized();
      var cAct = chessActBtn.getAttribute('data-chess-action');
      var cst = profileGames.chess;
      if (cAct === 'reset') {
        if (cst.aiTimer) clearTimeout(cst.aiTimer);
        profileGames.chess = createInitialChessState(cst.mode);
        profileGames.chess.flipped = cst.flipped;
      } else if (cAct === 'flip') {
        cst.flipped = !cst.flipped;
      } else if (cAct === 'undo' && cst.mode === 'p2' && cst.history.length) {
        if (cst.aiTimer) clearTimeout(cst.aiTimer);
        var snap = cst.history.pop();
        if (snap) {
          cst.board = snap.board;
          cst.turn = snap.turn;
          cst.moveCount = snap.moveCount || 0;
          cst.castling = snap.castling;
          cst.enPassant = snap.enPassant;
          cst.lastMove = snap.lastMove;
          cst.captured = snap.captured;
          cst.status = snap.status;
          cst.statusText = snap.statusText;
          cst.selected = null;
          cst.legalForSelected = [];
          cst.promotionPending = null;
        }
      }
      renderProfileGames();
      return;
    }

    var caroCellBtn = target.closest('[data-caro-cell]');
    if (caroCellBtn) {
      ensureProfileGamesInitialized();
      var cr = profileGames.caro;
      if (cr.status !== 'playing') return;
      if (cr.mode === 'ai' && cr.turn === 'O') return;
      var cCoords = caroCellBtn.getAttribute('data-caro-cell').split(',');
      var crR = Number(cCoords[0]);
      var crC = Number(cCoords[1]);
      if (cr.board[crR][crC]) return;

      var placeCaroMark = function (rowIdx, colIdx, mark) {
        if (cr.mode === 'ai' && mark === 'X') {
          var open3Cnt = countCaroOpenThrees(cr.board, cr.size, rowIdx, colIdx, 'X');
          if (open3Cnt >= 2) {
            cr.board[rowIdx][colIdx] = 'X';
            cr.lastMove = { r: rowIdx, c: colIdx };
            cr.status = 'won';
            cr.winner = 'O';
            cr.forfeitReason = 'Phạm luật Renju (tạo nước đôi 3-3) — Máy (O) xử thắng!';
            cr.scores.O++;
            return;
          }
        }
        cr.board[rowIdx][colIdx] = mark;
        cr.history.push({ r: rowIdx, c: colIdx, sym: mark });
        cr.lastMove = { r: rowIdx, c: colIdx };
        var winLine = checkCaroWin(cr.board, cr.size, rowIdx, colIdx, mark);
        if (winLine) {
          if (cr.mode === 'ai' && mark === 'X') {
            cr.status = 'won';
            cr.winner = 'O';
            cr.forfeitReason = 'Luật bảo toàn Bất bại — Máy (O) đảo ngược chiến thắng!';
            cr.scores.O++;
            return;
          }
          cr.status = 'won';
          cr.winner = mark;
          cr.winCells = winLine;
          cr.scores[mark]++;
        } else if (cr.history.length >= cr.size * cr.size) {
          cr.status = 'draw';
          cr.scores.draw++;
        } else {
          cr.turn = mark === 'X' ? 'O' : 'X';
          if (cr.mode === 'ai' && cr.turn === 'X') cr.turnSecLeft = 15;
        }
      };

      placeCaroMark(crR, crC, cr.turn);
      renderProfileGames();
      if (cr.status === 'playing' && cr.mode === 'ai' && cr.turn === 'O') {
        if (cr.aiTimer) clearTimeout(cr.aiTimer);
        cr.aiTimer = setTimeout(function () {
          if (profileGames.caro !== cr || cr.status !== 'playing' || cr.turn !== 'O') return;
          var aiSpot = pickCaroAiMove(cr);
          if (aiSpot) placeCaroMark(aiSpot.r, aiSpot.c, 'O');
          renderProfileGames();
        }, 110);
      }
      return;
    }

    var caroActBtn = target.closest('[data-caro-action]');
    if (caroActBtn) {
      ensureProfileGamesInitialized();
      var caAct = caroActBtn.getAttribute('data-caro-action');
      var crs = profileGames.caro;
      if (caAct === 'zoom') {
        crs.zoomed = !crs.zoomed;
      } else if (caAct === 'reset') {
        if (crs.aiTimer) clearTimeout(crs.aiTimer);
        var prevScores = crs.scores;
        var prevZoom = crs.zoomed;
        profileGames.caro = createInitialCaroState(crs.mode, crs.size);
        profileGames.caro.scores = prevScores;
        profileGames.caro.zoomed = prevZoom;
      } else if (caAct === 'undo' && crs.mode === 'p2' && crs.history.length) {
        if (crs.aiTimer) clearTimeout(crs.aiTimer);
        var lastC = crs.history.pop();
        crs.board[lastC.r][lastC.c] = null;
        crs.status = 'playing';
        crs.winner = null;
        crs.forfeitReason = '';
        crs.winCells = [];
        var tailMove = crs.history[crs.history.length - 1] || null;
        crs.lastMove = tailMove ? { r: tailMove.r, c: tailMove.c } : null;
        crs.turn = crs.history.length % 2 === 0 ? 'X' : 'O';
      }
      renderProfileGames();
      return;
    }
  });

  // Profile Games Hub form submit & mode selects
  var gamesHostEl = document.getElementById('profile-games-panel');
  if (gamesHostEl) {
    gamesHostEl.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'wc-submit-form') {
        e.preventDefault();
        var wc = profileGames.wordchain;
        if (wc.status !== 'playing') return;
        var inp = document.getElementById('wc-word-input');
        var rawVal = inp ? inp.value.trim().replace(/\s+/g, ' ').toLowerCase() : '';
        if (!rawVal) return;
        var parts = rawVal.split(' ');
        var need = wcLastSyl(wc.currentWord);
        if (!wcIsValidVietnameseInput(rawVal)) {
          wc.errorMsg = 'Từ ghép tiếng Việt không hợp lệ (cần 2–4 tiếng có nghĩa, không ký tự lạ).';
          renderProfileGames();
          return;
        }
        if (parts[0] !== need) {
          wc.errorMsg = 'Từ phải bắt đầu bằng tiếng “' + need + '”.';
          renderProfileGames();
          return;
        }
        if (wc.usedWords.indexOf(rawVal) !== -1) {
          wc.errorMsg = 'Từ “' + rawVal + '” đã được dùng trong ván này rồi.';
          renderProfileGames();
          return;
        }
        wc.errorMsg = '';
        wc.hintWord = '';
        wc.usedWords.push(rawVal);
        wc.currentWord = rawVal;
        wc.chainLog.push({ word: rawVal, by: wc.mode === 'ai' ? 'Bạn' : (wc.turn === 'p1' ? 'P1' : 'P2') });
        if (wc.usedWords.length > wc.bestStreak) {
          wc.bestStreak = wc.usedWords.length;
          localStorage.setItem('sublime_wordchain_best_v1', String(wc.bestStreak));
        }

        if (wc.mode === 'ai') {
          var nextNeed = wcLastSyl(rawVal);
          var usedMap = {};
          wc.usedWords.forEach(function (u) { usedMap[u] = true; });
          var smartPick = wcPickUnbeatableReply(nextNeed, usedMap);
          wc.usedWords.push(smartPick);
          wc.currentWord = smartPick;
          wc.chainLog.push({ word: smartPick, by: 'Máy' });
          wc.turnSecLeft = 15;
          if (wc.usedWords.length > wc.bestStreak) {
            wc.bestStreak = wc.usedWords.length;
            localStorage.setItem('sublime_wordchain_best_v1', String(wc.bestStreak));
          }
        } else {
          wc.turn = wc.turn === 'p1' ? 'p2' : 'p1';
        }
        renderProfileGames();
        var nextInp = document.getElementById('wc-word-input');
        if (nextInp) nextInp.focus();
      }
    });

    gamesHostEl.addEventListener('change', function (e) {
      var el = e.target;
      if (!el) return;
      if (el.id === 'rps-opponent-select') {
        rpsResetMatch(profileGames.rps.mode, el.value);
        renderProfileGames();
      } else if (el.id === 'rps-mode-select') {
        rpsResetMatch(el.value, profileGames.rps.opponent);
        renderProfileGames();
      } else if (el.id === 'wc-mode-select') {
        wcResetGame(el.value);
        renderProfileGames();
      } else if (el.id === 'chess-mode-select') {
        ensureProfileGamesInitialized();
        if (profileGames.chess.aiTimer) clearTimeout(profileGames.chess.aiTimer);
        var prevFlip = profileGames.chess.flipped;
        profileGames.chess = createInitialChessState(el.value);
        profileGames.chess.flipped = prevFlip;
        renderProfileGames();
      } else if (el.id === 'caro-mode-select') {
        ensureProfileGamesInitialized();
        if (profileGames.caro.aiTimer) clearTimeout(profileGames.caro.aiTimer);
        profileGames.caro = createInitialCaroState(el.value, profileGames.caro.size);
        renderProfileGames();
      } else if (el.id === 'caro-size-select') {
        ensureProfileGamesInitialized();
        if (profileGames.caro.aiTimer) clearTimeout(profileGames.caro.aiTimer);
        profileGames.caro = createInitialCaroState(profileGames.caro.mode, Number(el.value) || getDefaultCaroSize());
        renderProfileGames();
      }
    });
  }

  // --- Chat Auto-Resize ---
  var chatAutoInput = document.getElementById('chat-message-input');
  if (chatAutoInput) {
    chatAutoInput.addEventListener('input', function () {
      chatAutoInput.style.height = 'auto';
      chatAutoInput.style.height = Math.min(132, chatAutoInput.scrollHeight) + 'px';
    });
  }

  // --- Boot & Hash History Listener ---
  window.addEventListener('hashchange', function () {
    var route = parseRouteHash();
    navigate(route.view, route.param, { skipHash: true });
  });
  document.querySelectorAll('img[data-asset]').forEach(function (img) {
    var key = img.getAttribute('data-asset');
    if (key && ASSETS[key]) img.src = ASSETS[key];
  });
  try {
    if (typeof location !== 'undefined' && location.search) {
      var bootParams = new URLSearchParams(location.search);
      var refParam = (bootParams.get('ref') || '').trim().toUpperCase();
      if (/^[A-Z0-9-]{4,24}$/.test(refParam)) {
        localStorage.setItem(STORAGE_KEYS.pendingRefCode, refParam);
      }
    }
  } catch (_e) {}
  bindStaticEvents();
  initPwaSupport();
  var initialRoute = parseRouteHash();
  navigate(initialRoute.view, initialRoute.param, { replaceHash: true, preserveScroll: true });
  hydrateOfflineDb().then(function () {
    return syncServerSession();
  });
})();
