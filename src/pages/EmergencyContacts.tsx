import { useState } from 'react';
import { Plus, Trash2, Phone, Copy, Check, X } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { useAppStore } from '@/store/useAppStore';
import {
  emergencyContactTypeLabels,
  emergencyContactTypeIcons,
  type EmergencyContactType,
  type EmergencyContact,
} from '@/types';

const typeOrder: EmergencyContactType[] = ['police', 'medical', 'embassy', 'hotel', 'family', 'other'];

const typeColors: Record<EmergencyContactType, string> = {
  police: 'from-red-400 to-rose-500',
  medical: 'from-emerald-400 to-green-500',
  embassy: 'from-blue-400 to-indigo-500',
  hotel: 'from-amber-400 to-orange-500',
  family: 'from-pink-400 to-rose-500',
  other: 'from-gray-400 to-slate-500',
};

export default function EmergencyContacts() {
  const { emergencyContacts, addEmergencyContact, deleteEmergencyContact, checkPhoneExists } = useAppStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    type: 'police' as EmergencyContactType,
    note: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const getContactsByType = (type: EmergencyContactType) =>
    emergencyContacts.filter((c) => c.type === type);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = '请输入联系人名称';
    }

    if (!formData.phone.trim()) {
      errors.phone = '请输入电话号码';
    } else if (!/^[\d\s\-+()]+$/.test(formData.phone.trim())) {
      errors.phone = '电话号码格式不正确';
    } else if (checkPhoneExists(formData.phone.trim())) {
      errors.phone = '该号码已存在';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddContact = () => {
    if (!validateForm()) return;

    addEmergencyContact({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      type: formData.type,
      note: formData.note.trim() || undefined,
    });

    setFormData({ name: '', phone: '', type: 'police', note: '' });
    setFormErrors({});
    setShowAddForm(false);
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone.replace(/\s/g, '')}`;
  };

  const handleCopy = async (contact: EmergencyContact) => {
    try {
      await navigator.clipboard.writeText(contact.phone);
      setCopiedId(contact.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = contact.phone;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedId(contact.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDelete = (id: string) => {
    deleteEmergencyContact(id);
    setDeleteConfirmId(null);
  };

  const totalCount = emergencyContacts.length;

  return (
    <div className="min-h-screen">
      <PageHeader
        title="紧急联系卡"
        subtitle="旅行必备，一键呼叫"
        emoji="🆘"
        rightAction={
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 active:scale-95 ${
              showAddForm
                ? 'bg-rose-500 hover:bg-rose-600 text-white'
                : 'bg-amber-500 hover:bg-amber-600 text-white'
            }`}
          >
            {showAddForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </button>
        }
      />

      <div className="container max-w-lg mx-auto px-4 py-6">
        {showAddForm && (
          <div className="card-paper p-5 mb-6 animate-slide-up">
            <h3 className="hand-title text-lg mb-4">添加紧急联系人</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-amber-800 mb-1.5">
                  联系人名称 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (formErrors.name) {
                      setFormErrors({ ...formErrors, name: '' });
                    }
                  }}
                  placeholder="例如：当地警察局、中国大使馆"
                  className={`input-field ${formErrors.name ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-200' : ''}`}
                  autoFocus
                />
                {formErrors.name && (
                  <p className="text-sm text-rose-500 mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-amber-800 mb-1.5">
                  电话号码 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    if (formErrors.phone) {
                      setFormErrors({ ...formErrors, phone: '' });
                    }
                  }}
                  placeholder="例如：110、+86-10-12345678"
                  className={`input-field ${formErrors.phone ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-200' : ''}`}
                />
                {formErrors.phone && (
                  <p className="text-sm text-rose-500 mt-1">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-amber-800 mb-2">
                  类型标签
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {typeOrder.map((type) => (
                    <button
                      key={type}
                      onClick={() => setFormData({ ...formData, type })}
                      className={`py-2 px-2 rounded-xl text-sm transition-all duration-200 ${
                        formData.type === type
                          ? `bg-gradient-to-r ${typeColors[type]} text-white shadow-md`
                          : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                      }`}
                    >
                      <span className="text-lg block">{emergencyContactTypeIcons[type]}</span>
                      <span className="text-xs mt-0.5 block">
                        {emergencyContactTypeLabels[type]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-amber-800 mb-1.5">
                  备注（可选）
                </label>
                <input
                  type="text"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  placeholder="例如：地址、工作时间等"
                  className="input-field"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setFormErrors({});
                    setFormData({ name: '', phone: '', type: 'police', note: '' });
                  }}
                  className="flex-1 btn-ghost"
                >
                  取消
                </button>
                <button
                  onClick={handleAddContact}
                  className="flex-1 btn-primary"
                >
                  添加
                </button>
              </div>
            </div>
          </div>
        )}

        {totalCount === 0 ? (
          <div className="card-paper p-10 text-center animate-fade-in">
            <div className="text-5xl mb-4">📞</div>
            <h3 className="hand-title text-xl text-amber-800 mb-2">
              还没有紧急联系人
            </h3>
            <p className="text-amber-700/70 mb-4">
              添加当地报警、医疗急救或使领馆号码
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              添加第一个联系人
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {typeOrder.map((type, typeIndex) => {
              const contacts = getContactsByType(type);
              if (contacts.length === 0) return null;

              return (
                <div
                  key={type}
                  className="animate-slide-up"
                  style={{ animationDelay: `${typeIndex * 80}ms` }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{emergencyContactTypeIcons[type]}</span>
                    <h3 className="hand-title text-lg text-amber-800">
                      {emergencyContactTypeLabels[type]}
                    </h3>
                    <span className="text-xs text-amber-700/50 bg-amber-100/50 px-2 py-0.5 rounded-full">
                      {contacts.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {contacts.map((contact, contactIndex) => (
                      <div
                        key={contact.id}
                        className="card-paper p-4 group animate-fade-in"
                        style={{ animationDelay: `${(typeIndex * 100) + (contactIndex * 50)}ms` }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium text-amber-900 truncate">
                                {contact.name}
                              </h4>
                            </div>
                            <button
                              onClick={() => handleCall(contact.phone)}
                              className="flex items-center gap-1.5 text-lg font-semibold text-emerald-600 hover:text-emerald-700 transition-colors"
                            >
                              <Phone className="w-4 h-4" />
                              <span>{contact.phone}</span>
                            </button>
                            {contact.note && (
                              <p className="text-sm text-amber-700/60 mt-1.5">
                                {contact.note}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => handleCopy(contact)}
                              className="w-9 h-9 flex items-center justify-center rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition-all duration-200 active:scale-95"
                              title="复制号码"
                            >
                              {copiedId === contact.id ? (
                                <Check className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>

                            {deleteConfirmId === contact.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleDelete(contact.id)}
                                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-all duration-200 active:scale-95"
                                  title="确认删除"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-gray-200 text-gray-600 hover:bg-gray-300 transition-all duration-200 active:scale-95"
                                  title="取消"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirmId(contact.id)}
                                className="w-9 h-9 flex items-center justify-center rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 transition-all duration-200 active:scale-95"
                                title="删除"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalCount > 0 && (
          <div className="mt-8 text-center text-amber-700/50 text-sm animate-fade-in">
            <p>💡 小贴士：点击号码可直接拨号，点击复制图标可复制号码</p>
          </div>
        )}
      </div>
    </div>
  );
}
