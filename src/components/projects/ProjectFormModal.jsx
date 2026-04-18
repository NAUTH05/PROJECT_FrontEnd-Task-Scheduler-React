import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { projectAPI } from '../../services/api';
import { Modal } from '../ui/Modal';

const STATUSES = ['Planning', 'Active', 'On Hold', 'Completed', 'Cancelled'];

export default function ProjectFormModal({ isOpen, onClose, onSuccess, project }) {
  const { user } = useAuth();
  const isEdit = !!project;
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    ProjectName: '',
    ProjectDescription: '',
    StartDate: '',
    EndDate: '',
    Status: 'Planning',
  });

  useEffect(() => {
    if (project) {
      setForm({
        ProjectName: project.ProjectName || '',
        ProjectDescription: project.ProjectDescription || '',
        StartDate: project.StartDate ? project.StartDate.slice(0, 10) : '',
        EndDate: project.EndDate ? project.EndDate.slice(0, 10) : '',
        Status: project.Status || 'Planning',
      });
    } else {
      setForm({ ProjectName: '', ProjectDescription: '', StartDate: '', EndDate: '', Status: 'Planning' });
    }
  }, [project, isOpen]);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await projectAPI.update(project.ProjectID, form);
        toast.success('Cập nhật dự án thành công');
      } else {
        await projectAPI.create({ ...form, OwnerUserID: user._id });
        toast.success('Tạo dự án thành công');
      }
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Chỉnh sửa dự án' : 'Tạo dự án mới'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Tên dự án *</label>
          <input className="input-field" value={form.ProjectName} onChange={set('ProjectName')} placeholder="Nhập tên dự án..." required />
        </div>
        <div>
          <label className="label">Mô tả *</label>
          <textarea className="input-field resize-none" rows={3} value={form.ProjectDescription} onChange={set('ProjectDescription')} placeholder="Mô tả dự án..." required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Ngày bắt đầu *</label>
            <input type="date" className="input-field" value={form.StartDate} onChange={set('StartDate')} required />
          </div>
          <div>
            <label className="label">Ngày kết thúc</label>
            <input type="date" className="input-field" value={form.EndDate} onChange={set('EndDate')} />
          </div>
        </div>
        <div>
          <label className="label">Trạng thái</label>
          <select className="input-field" value={form.Status} onChange={set('Status')}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Hủy</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Tạo dự án'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
