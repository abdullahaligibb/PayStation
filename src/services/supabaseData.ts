import { supabase } from './supabase';

function throwSupabaseError(error: unknown): never {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    throw new Error(error.message);
  }

  throw new Error(JSON.stringify(error));
}

export interface RemoteProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar_url?: string | null;
  show_on_map: boolean;
  latitude?: number | null;
  longitude?: number | null;
  location_updated_at?: string | null;
}

export interface RemoteFriendRequest {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  responded_at?: string | null;
  requester?: RemoteProfile;
  addressee?: RemoteProfile;
}

export async function upsertRemoteProfile(profile: {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  showOnMap?: boolean;
}): Promise<void> {
  // Profile sind remote, damit Freunde dich finden und PayMap dich anzeigen kann.
  const { error } = await supabase.from('profiles').upsert({
    id: profile.id,
    name: profile.name,
    email: profile.email.toLowerCase(),
    phone: profile.phone,
    avatar_url: profile.avatarUrl,
    show_on_map: profile.showOnMap ?? false
  }, {
    onConflict: 'id'
  });

  if (error) throwSupabaseError(error);
}

export async function uploadRemoteAvatar(userId: string, avatarUri: string): Promise<string> {
  if (avatarUri.startsWith('http')) {
    return avatarUri;
  }

  const response = await fetch(avatarUri);
  const arrayBuffer = await response.arrayBuffer();
  const filePath = `${userId}/profile.jpg`;
  const { error } = await supabase.storage
    .from('avatars')
    .upload(filePath, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true
    });

  if (error) throwSupabaseError(error);

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function getRemoteProfile(id: string): Promise<RemoteProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throwSupabaseError(error);
  return data;
}

export async function searchRemoteProfiles(query: string, currentUserId: string): Promise<RemoteProfile[]> {
  const cleanQuery = query.trim();

  if (cleanQuery.length < 3) {
    return [];
  }

  const fields: Array<'email' | 'phone' | 'name'> = ['email', 'phone', 'name'];
  // Suche laeuft ueber Name, E-Mail und Telefonnummer in der profiles-Tabelle.
  const results = await Promise.all(fields.map(field => supabase
    .from('profiles')
    .select('*')
    .neq('id', currentUserId)
    .ilike(field, `%${cleanQuery}%`)
    .limit(8)));

  const firstError = results.find(result => result.error)?.error;

  if (firstError) throwSupabaseError(firstError);

  return [...new Map(results
    .flatMap(result => result.data ?? [])
    .map(profile => [profile.id, profile])).values()];
}

export async function sendRemoteFriendRequest(currentUserId: string, addresseeId: string): Promise<void> {
  // Freundschaften muessen remote gespeichert werden, weil zwei Accounts beteiligt sind.
  const { error } = await supabase.from('friend_requests').insert({
    requester_id: currentUserId,
    addressee_id: addresseeId,
    status: 'pending'
  });

  if (error) throwSupabaseError(error);
}

export async function listRemoteFriendRequests(currentUserId: string): Promise<RemoteFriendRequest[]> {
  // Laedt eingehende und ausgehende Anfragen fuer den aktuellen Account.
  const { data, error } = await supabase
    .from('friend_requests')
    .select(`
      id,
      requester_id,
      addressee_id,
      status,
      created_at,
      responded_at,
      requester:profiles!friend_requests_requester_id_fkey(*),
      addressee:profiles!friend_requests_addressee_id_fkey(*)
    `)
    .or(`requester_id.eq.${currentUserId},addressee_id.eq.${currentUserId}`)
    .order('created_at', { ascending: false });

  if (error) throwSupabaseError(error);
  return (data ?? []) as unknown as RemoteFriendRequest[];
}

export async function respondToRemoteFriendRequest(requestId: string, status: 'accepted' | 'rejected'): Promise<void> {
  const { error } = await supabase
    .from('friend_requests')
    .update({
      status,
      responded_at: new Date().toISOString()
    })
    .eq('id', requestId);

  if (error) throwSupabaseError(error);
}

export async function updateRemoteMapConsent(userId: string, showOnMap: boolean): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ show_on_map: showOnMap })
    .eq('id', userId);

  if (error) throwSupabaseError(error);
}

export async function updateRemoteLocation(userId: string, latitude: number, longitude: number): Promise<void> {
  // PayMap speichert die letzte bekannte Position mit Zeitstempel.
  const { error } = await supabase
    .from('profiles')
    .update({
      latitude,
      longitude,
      location_updated_at: new Date().toISOString()
    })
    .eq('id', userId);

  if (error) throwSupabaseError(error);
}
