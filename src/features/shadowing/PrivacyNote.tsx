import { ShieldCheck } from 'lucide-react';
import { Icon } from '../../components/Icon';

/** Where the recording goes. In the practice card until the first take, always in "Nói nhại là gì?". */
export default function PrivacyNote({ recognition }: { recognition: boolean }) {
  return (
    <p className="shadow-privacy">
      <Icon icon={ShieldCheck} size={15} />
      <span>
        Bản ghi chỉ nằm tạm trong trang, không lưu, không tải lên.
        {recognition && ' Riêng phần chuyển giọng thành chữ, Chrome/Edge gửi âm thanh tới máy chủ Google/Microsoft.'}
      </span>
    </p>
  );
}
