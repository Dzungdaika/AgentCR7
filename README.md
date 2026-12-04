<div align="center">

# AgentCR7

**Đội bot AI của riêng bạn, trong một app chat trên máy tính.**

[Tải bản mới nhất](https://github.com/Dzungdaika/AgentCR7/releases/latest)

</div>

Mỗi bot trong thanh bên là một trợ lý AI thật (Claude, Codex, Antigravity… chạy ngay trên máy bạn), có tính cách, mô hình AI và các ứng dụng kết nối riêng. Bạn nhắn tin cho bot như nhắn cho người, xem bot làm việc và duyệt những việc quan trọng.

## Cài đặt (Windows)

1. Vào [trang phát hành](https://github.com/Dzungdaika/AgentCR7/releases/latest), tải tệp `AgentCR7-<phiên bản>-setup.exe`.
2. Mở tệp vừa tải. Nếu Windows hiện "Windows protected your PC", bấm **More info** rồi bấm **Run anyway**. Cảnh báo này xuất hiện vì bộ cài chưa mua chữ ký số; app không có gì lạ.
3. App tự cài và tự mở. Không cần quyền quản trị.

## Tự cập nhật

Mỗi khi có bản mới trên trang phát hành, app tự tải về và cài khi bạn không dùng tới (hoặc khi bạn bấm khởi động lại). Dữ liệu và bot của bạn giữ nguyên.

## Kết nối ứng dụng (Google Drive, Gmail…)

App dùng Composio để nối bot với các ứng dụng. **Không cần tạo khóa gì cả**: cài xong là bật kết nối được ngay (app tự dùng máy trung gian miễn phí có sẵn).

Không bắt buộc: ai muốn tự chủ hoàn toàn thì có thể dùng khóa Composio riêng (miễn phí):

1. Đăng ký tại composio.dev, vào **Settings > API Keys**, tạo khóa bắt đầu bằng `ak_`.
2. Trong app: **Cài đặt > Kho bí mật > Khóa AI và ứng dụng > Ứng dụng và công cụ**, dán vào ô "Khóa dự án Composio".

Không chia sẻ khóa của mình cho người khác.

## Nguồn gốc và giấy phép

AgentCR7 là bản sửa đổi của [OpenMausBot](https://github.com/milind-soni/OpenMausBot) (tác giả Milind Soni và cộng sự), phát hành theo giấy phép Apache 2.0. Xem [LICENSE](LICENSE) và [NOTICE](NOTICE). Hướng dẫn gốc của OpenMausBot (tiếng Anh) ở [docs/README-goc-OpenMausBot.md](docs/README-goc-OpenMausBot.md).

Những thay đổi chính so với bản gốc: giao diện và tên AgentCR7, tắt gửi thống kê và báo lỗi về máy chủ tác giả gốc, gỡ phần tài khoản Cloud và bán hàng, tự cập nhật từ kho này.

AgentCR7 không liên quan tới, và không được tài trợ hay xác nhận bởi, tác giả OpenMausBot hay bất kỳ cá nhân, thương hiệu nào khác.

---

*English: AgentCR7 is a modified distribution of OpenMausBot (Apache-2.0). Download the Windows installer from the Releases page.*
