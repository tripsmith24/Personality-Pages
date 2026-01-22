/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button, Input, Card, CardHeader, CardContent, Alert } from '@/components/ui';
import type { Profile } from '@/types';

export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Profile form state
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Photo upload state
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoMessage, setPhotoMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Export state
  const [exporting, setExporting] = useState(false);

  // Delete state
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single() as { data: Profile | null };

      if (data) {
        setProfile(data);
        setName(data.name || '');
        setHeadline(data.headline || '');
      }
      setLoading(false);
    }

    loadProfile();
  }, [supabase, router]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({ name, headline })
        .eq('id', user.id);

      if (error) throw error;

      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
      router.refresh();
    } catch {
      setProfileMessage({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setPhotoMessage({ type: 'error', text: 'Please select an image file.' });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage({ type: 'error', text: 'Image must be less than 5MB.' });
      return;
    }

    setPhotoUploading(true);
    setPhotoMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update profile with photo URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ photo_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setProfile((prev) => prev ? { ...prev, photo_url: publicUrl } : null);
      setPhotoMessage({ type: 'success', text: 'Photo updated successfully.' });
      router.refresh();
    } catch {
      setPhotoMessage({ type: 'error', text: 'Failed to upload photo.' });
    } finally {
      setPhotoUploading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword !== confirmNewPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMessage({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }

    setPasswordSaving(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setPasswordMessage({ type: 'success', text: 'Password updated successfully.' });
      setNewPassword('');
      setConfirmNewPassword('');
    } catch {
      setPasswordMessage({ type: 'error', text: 'Failed to update password.' });
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleExportData = async () => {
    setExporting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch all user data
      const [profileRes, assessmentsRes, summariesRes, conversationsRes, growthPathsRes] =
        await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).single(),
          supabase.from('assessments').select('*').eq('user_id', user.id),
          supabase.from('profile_summaries').select('*').eq('user_id', user.id),
          supabase.from('conversations').select('*').eq('user_id', user.id),
          supabase.from('growth_paths').select('*').eq('user_id', user.id),
        ]);

      const exportData = {
        exported_at: new Date().toISOString(),
        profile: profileRes.data,
        assessments: assessmentsRes.data,
        profile_summaries: summariesRes.data,
        conversations: conversationsRes.data,
        growth_paths: growthPathsRes.data,
      };

      // Download as JSON
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `personality-pages-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      setDeleteError('Please type DELETE to confirm.');
      return;
    }

    setDeleting(true);
    setDeleteError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Delete user data (cascades due to foreign keys)
      await supabase.from('profiles').delete().eq('id', user.id);

      // Sign out
      await supabase.auth.signOut();

      router.push('/');
    } catch {
      setDeleteError('Failed to delete account. Please try again.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-2xl font-semibold text-stone-800">Settings</h1>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium text-stone-800">Profile</h2>
        </CardHeader>
        <CardContent>
          {profileMessage && (
            <Alert variant={profileMessage.type} className="mb-4">
              {profileMessage.text}
            </Alert>
          )}
          <form onSubmit={handleProfileSave} className="space-y-4">
            <Input
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            <Input
              label="Headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="A short description about yourself"
            />
            <Button type="submit" loading={profileSaving}>
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Profile Photo */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium text-stone-800">Profile Photo</h2>
        </CardHeader>
        <CardContent>
          {photoMessage && (
            <Alert variant={photoMessage.type} className="mb-4">
              {photoMessage.text}
            </Alert>
          )}
          <div className="flex items-center space-x-4">
            {profile?.photo_url ? (
              <img
                src={profile.photo_url}
                alt=""
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-stone-200 flex items-center justify-center">
                <span className="text-2xl font-medium text-stone-500">
                  {(name || profile?.email || '?').charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                loading={photoUploading}
              >
                Upload new photo
              </Button>
              <p className="mt-1 text-sm text-stone-500">
                JPG, PNG, or GIF. Max 5MB.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium text-stone-800">Change Password</h2>
        </CardHeader>
        <CardContent>
          {passwordMessage && (
            <Alert variant={passwordMessage.type} className="mb-4">
              {passwordMessage.text}
            </Alert>
          )}
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input
              label="New password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
            <Input
              label="Confirm new password"
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Confirm your new password"
              autoComplete="new-password"
            />
            <Button type="submit" loading={passwordSaving}>
              Update password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Export Data */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium text-stone-800">Export Your Data</h2>
        </CardHeader>
        <CardContent>
          <p className="text-stone-600 mb-4">
            Download all your data including your profile, assessments,
            summaries, conversations, and growth paths as a JSON file.
          </p>
          <Button variant="secondary" onClick={handleExportData} loading={exporting}>
            Export all data
          </Button>
        </CardContent>
      </Card>

      {/* Delete Account */}
      <Card className="border-red-200">
        <CardHeader>
          <h2 className="text-lg font-medium text-red-700">Delete Account</h2>
        </CardHeader>
        <CardContent>
          <p className="text-stone-600 mb-4">
            Permanently delete your account and all associated data. This action
            cannot be undone.
          </p>
          {deleteError && (
            <Alert variant="error" className="mb-4">
              {deleteError}
            </Alert>
          )}
          <div className="space-y-4">
            <Input
              label="Type DELETE to confirm"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
            />
            <Button
              variant="danger"
              onClick={handleDeleteAccount}
              loading={deleting}
              disabled={deleteConfirm !== 'DELETE'}
            >
              Delete my account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
