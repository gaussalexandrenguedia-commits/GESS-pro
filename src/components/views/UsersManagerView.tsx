import React, { useState } from 'react';
import { ArrowRight, Check, Edit3, Search, Trash2, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RoleKey, User } from '../../types';
import { RoleBadge } from '../common/Badges';

export const UsersManagerView: React.FC = () => {
  const {
    state,
    currentUserId,
    registerOrAddUser,
    updateUser,
    deleteUser,
    loginAs,
  } = useApp();

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [nom, setNom] = useState('');
  const [role, setRole] = useState<RoleKey>('etu');
  const [meta, setMeta] = useState('');
  const [email, setEmail] = useState('');
  const [autoLogin, setAutoLogin] = useState(false);

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const startEdit = (u: User) => {
    setEditingUser(u);
    setNom(u.nom);
    setRole(u.role);
    setMeta(u.meta);
    setEmail(u.email);
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setNom('');
    setRole('etu');
    setMeta('');
    setEmail('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUser({
        id: editingUser.id,
        nom: nom.trim(),
        role,
        meta: meta.trim(),
        email: email.trim(),
      });
      cancelEdit();
    } else {
      registerOrAddUser({ nom, role, meta, email }, autoLogin);
      if (!autoLogin) cancelEdit();
    }
  };

  const q = userSearch.toLowerCase().trim();
  const filtered = state.users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (!q) return true;
    return `${u.nom} ${u.meta} ${u.email}`.toLowerCase().includes(q);
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 pro-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-base font-extrabold flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-brand-700 dark:text-emerald-400" />
            {editingUser ? 'Modifier un profil' : 'Inscrire une personne'}
          </h3>
          {editingUser && (
            <button
              onClick={cancelEdit}
              className="text-xs font-bold text-rose-600 cursor-pointer"
            >
              Annuler
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Ajoutez ou modifiez un étudiant, un enseignant ou un membre du service académique.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Nom complet *
            </label>
            <input
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
              placeholder="Ex: Dr Mireille Abena"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Rôle dans l’institution *
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RoleKey)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="etu">Étudiant</option>
              <option value="enc">Enseignant Encadreur</option>
              <option value="adm">Administration / Scolarité</option>
              <option value="chef">Chef de Département</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Matricule / Grade / Spécialité
            </label>
            <input
              value={meta}
              onChange={(e) => setMeta(e.target.value)}
              placeholder="Ex: Matricule 24G055 · Réseaux"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Email académique
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ex: prenom.nom@univ-yaounde.cm"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          {!editingUser && (
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={autoLogin}
                onChange={(e) => setAutoLogin(e.target.checked)}
                className="rounded border-slate-300 text-brand-600"
              />
              Ouvrir cette session immédiatement après création
            </label>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-xs shadow-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {editingUser ? 'Enregistrer les modifications' : 'Enregistrer dans l’annuaire'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-8 pro-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-extrabold">
            Annuaire académique ({filtered.length}/{state.users.length})
          </h3>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-52">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Rechercher..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            >
              <option value="all">Tous les profils</option>
              <option value="etu">Étudiants</option>
              <option value="enc">Encadreurs</option>
              <option value="adm">Administration</option>
              <option value="chef">Direction</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Nom & Email</th>
                <th className="p-3">Rôle</th>
                <th className="p-3">Informations</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((u) => {
                const isMe = u.id === currentUserId;
                return (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="p-3">
                      <div className="font-bold">
                        {u.nom}{' '}
                        {isMe && (
                          <span className="text-[11px] font-bold text-brand-700 dark:text-emerald-400">
                            (Session active)
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="p-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="p-3 text-xs text-slate-500">{u.meta}</td>
                    <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                      {!isMe && (
                        <button
                          onClick={() => loginAs(u.id, 'main')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-brand-700 dark:text-emerald-300 hover:bg-brand-700 hover:text-white text-xs font-bold transition cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" /> Ouvrir
                        </button>
                      )}
                      <button
                        onClick={() => startEdit(u)}
                        title="Modifier"
                        className="inline-flex items-center p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {!isMe && (
                        <button
                          onClick={() => deleteUser(u.id)}
                          title="Supprimer"
                          className="inline-flex items-center p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 hover:bg-rose-600 hover:text-white transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
