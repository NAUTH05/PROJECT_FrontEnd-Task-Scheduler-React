import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { memberAPI, taskAPI } from '../../services/api';
import { Modal } from '../ui/Modal';

const STATUSES = ['Backlog', 'In Progress', 'In Review', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function TaskFormModal({ isOpen, onClose, onSuccess, task, projectId, projectStartDate }) {
  const isEdit = !!task;
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({
    TaskName: '',
    TaskDescription: '',
    DueDate: '',
    Priority: 'Medium',
    Status: 'Backlog',
    AssignedToUserID: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    const pid = projectId || task?.ProjectID;
    if (pid) {
      memberAPI.getMembers(pid).then(res => {
        const all = res.data.members || [];
        const owner = res.data.owner;
        setMembers(owner ? [{ UserID: owner.UserID, UserName: owner.UserName, Role: 'owner' }, ...all] : all);
      }).catch(() => {});
    }
    if (task) {
      setForm({
        TaskName: task.TaskName || '',
        TaskDescription: task.TaskDescription || '',
        DueDate: task.DueDate ? task.DueDate.slice(0, 10) : '',
        Priority: task.Priority || 'Medium',
        Status: task.Status || 'Backlog',
        AssignedToUserID: task.AssignedToUserID || '',
      });
    } else {
      setForm({ TaskName: '', TaskDescription: '', DueDate: '', Priority: 'Medium', Status: 'Backlog', AssignedToUserID: '' });
    }
  }, [task, isOpen]);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const minDate = projectStartDate ? projectStartDate.slice(0, 10) : undefined;

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Client-side date validation
    if (minDate && form.DueDate && form.DueDate < minDate) {
      toast.error(`Hạn chót phải từ ngày ${new Date(minDate).toLocaleDateString('vi-VN')} trở đi`);
      return;
    }
    setLoading(true);
    try {
      const payload = { ...form, ProjectID: projectId || task?.ProjectID };
      if (!payload.AssignedToUserID) delete payload.AssignedToUserID;
      if (isEdit) {
        await taskAPI.update(task.TaskID, payload);
        toast.success('Cập nhật task thành công');
      } else {
        await taskAPI.create(payload);
        toast.success('Tạo task thành công');
      }
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Chỉnh sửa task' : 'Tạo task mới'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Tên task *</label>
          <input className="input-field" value={form.TaskName} onChange={set('TaskName')} placeholder="Nhập tên task..." required />
        </div>
        <div>
          <label className="label">Mô tả *</label>
          <textarea className="input-field resize-none" rows={3} value={form.TaskDescription} onChange={set('TaskDescription')} placeholder="Mô tả task..." required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Hạn hoàn thành *</label>
            <input
              type="date"
              className="input-field"
              value={form.DueDate}
              onChange={set('DueDate')}
              min={minDate}
              required
            />
            {minDate && (
              <p className="text-xs text-slate-500 mt-1">
                Không được trước {new Date(minDate).toLocaleDateString('vi-VN')} (ngày bắt đầu dự án)
              </p>
            )}
          </div>
          <div>
            <label className="label">Mức độ ưu tiên</label>
            <select className="input-field" value={form.Priority} onChange={set('Priority')}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Trạng thái</label>
          <select className="input-field" value={form.Status} onChange={set('Status')}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Giao cho</label>
          <select className="input-field" value={form.AssignedToUserID} onChange={set('AssignedToUserID')}>
            <option value="">-- Chưa giao --</option>
            {members.map(m => (
              <option key={m.UserID} value={m.UserID}>
                {m.UserName}{m.Role === 'owner' ? ' (Owner)' : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Hủy</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Tạo task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
