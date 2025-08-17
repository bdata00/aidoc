import { db } from "./db";
import { 
  users, 
  organizationUnits, 
  documentCategories, 
  documents, 
  channels,
  keywords,
  activityLogs
} from "@shared/schema";

async function seedDatabase() {
  console.log("Bắt đầu tạo dữ liệu mẫu...");

  try {
    // Tạo đơn vị tổ chức
    console.log("Tạo đơn vị tổ chức...");
    
    const [vpdh] = await db.insert(organizationUnits).values({
      name: "VP Điều hành",
      code: "VPDH",
      level: 1,
      isActive: true,
      parentId: null,
      managerId: null,
      description: "Văn phòng điều hành Tập đoàn THACO"
    }).returning();

    const [mienBac] = await db.insert(organizationUnits).values({
      name: "Miền Bắc",
      code: "MB",
      level: 2,
      isActive: true,
      parentId: vpdh.id,
      managerId: null,
      description: "Khu vực miền Bắc"
    }).returning();

    const [mienNam] = await db.insert(organizationUnits).values({
      name: "Miền Nam",
      code: "MN", 
      level: 2,
      isActive: true,
      parentId: vpdh.id,
      managerId: null,
      description: "Khu vực miền Nam"
    }).returning();

    const [khoiSanXuat] = await db.insert(organizationUnits).values({
      name: "Khối Sản xuất",
      code: "KSX",
      level: 2,
      isActive: true,
      parentId: vpdh.id,
      managerId: null,
      description: "Khối sản xuất chính"
    }).returning();

    const [thacoAutoHP] = await db.insert(organizationUnits).values({
      name: "THACO AUTO Hải Phòng",
      code: "TAHP",
      level: 3,
      isActive: true,
      parentId: mienBac.id,
      managerId: null,
      description: "Nhà máy THACO AUTO tại Hải Phòng"
    }).returning();

    const [thacoAutoBD] = await db.insert(organizationUnits).values({
      name: "THACO AUTO Bình Dương",
      code: "TABD",
      level: 3,
      isActive: true,
      parentId: mienNam.id,
      managerId: null,
      description: "Nhà máy THACO AUTO tại Bình Dương"
    }).returning();

    // Tạo tài khoản admin
    console.log("Tạo tài khoản admin...");
    
    const [adminUser] = await db.insert(users).values({
      username: "admin",
      password: "password",
      email: "admin@thaco.com.vn",
      fullName: "Quản trị viên hệ thống",
      role: "admin",
      organizationUnitId: vpdh.id,
      isActive: true
    }).returning();

    // Tạo danh mục tài liệu
    console.log("Tạo danh mục tài liệu...");
    
    const [policyCategory] = await db.insert(documentCategories).values({
      name: "Chính sách & Quy định",
      organizationUnitId: vpdh.id,
      description: "Các văn bản chính sách và quy định của tập đoàn"
    }).returning();

    const [procedureCategory] = await db.insert(documentCategories).values({
      name: "Quy trình & Hướng dẫn",
      organizationUnitId: vpdh.id,
      description: "Quy trình làm việc và hướng dẫn thực hiện"
    }).returning();

    // Tạo tài liệu mẫu
    console.log("Tạo tài liệu mẫu...");
    
    await db.insert(documents).values({
      title: "Quy định về Quản lý Thông tin Nội bộ",
      description: "Quy định chung về quản lý và bảo mật thông tin nội bộ tập đoàn",
      type: "policy",
      fileName: "QD-QLTT-2024.pdf",
      filePath: "/documents/QD-QLTT-2024.pdf",
      fileSize: 2048000,
      authorId: adminUser.id,
      organizationUnitId: vpdh.id,
      categoryId: policyCategory.id,
      status: "approved",
      version: 1,
      metadata: {}
    });

    await db.insert(documents).values({
      title: "Hướng dẫn Sử dụng Hệ thống IMS",
      description: "Hướng dẫn chi tiết cách sử dụng hệ thống quản lý thông tin IMS",
      type: "manual",
      fileName: "HD-IMS-2024.pdf", 
      filePath: "/documents/HD-IMS-2024.pdf",
      fileSize: 5120000,
      authorId: adminUser.id,
      organizationUnitId: vpdh.id,
      categoryId: procedureCategory.id,
      status: "draft",
      version: 1,
      metadata: {}
    });

    // Tạo kênh truyền thông
    console.log("Tạo kênh truyền thông...");
    
    await db.insert(channels).values({
      name: "THACO Official Facebook",
      type: "facebook",
      url: "https://facebook.com/thaco.official",
      organizationUnitId: vpdh.id,
      responsibleUserId: adminUser.id,
      isActive: true,
      description: "Trang Facebook chính thức của THACO",
      region: "national",
      platform: "facebook",
      category: "social_media",
      metrics: {}
    });

    await db.insert(channels).values({
      name: "Báo Đầu tư",
      type: "news_website",
      url: "https://baodautu.vn",
      organizationUnitId: vpdh.id,
      responsibleUserId: adminUser.id,
      isActive: true,
      description: "Báo Đầu tư - nguồn tin kinh tế",
      region: "national",
      platform: "web",
      category: "news",
      metrics: {}
    });

    // Tạo từ khóa giám sát
    console.log("Tạo từ khóa giám sát...");
    
    await db.insert(keywords).values({
      keyword: "THACO",
      priority: "high",
      category: "brand",
      isActive: true,
      alertThreshold: 10,
      createdBy: adminUser.id
    });

    await db.insert(keywords).values({
      keyword: "Trường Hải",
      priority: "high",
      category: "brand",
      isActive: true,
      alertThreshold: 5,
      createdBy: adminUser.id
    });

    await db.insert(keywords).values({
      keyword: "ô tô THACO",
      priority: "medium",
      category: "product",
      isActive: true,
      alertThreshold: 15,
      createdBy: adminUser.id
    });

    // Tạo nhật ký hoạt động
    console.log("Tạo nhật ký hoạt động...");
    
    await db.insert(activityLogs).values({
      userId: adminUser.id,
      action: "system_init",
      resourceType: "system",
      resourceId: null,
      details: "Khởi tạo hệ thống và tạo dữ liệu mẫu",
      metadata: { version: "1.0.0" }
    });

    console.log("✓ Hoàn thành tạo dữ liệu mẫu!");
    console.log("Tài khoản admin: username=admin, password=password");
    
  } catch (error) {
    console.error("Lỗi khi tạo dữ liệu mẫu:", error);
    throw error;
  }
}

// Chạy script tạo dữ liệu mẫu
seedDatabase().then(() => {
  console.log("Hoàn thành!");
  process.exit(0);
}).catch((error) => {
  console.error("Lỗi:", error);
  process.exit(1);
});