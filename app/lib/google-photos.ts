import { google } from 'googleapis';

export function createOAuth2Client() {
  if (!process.env.GOOGLE_REDIRECT_URI) {
    console.warn('[google-photos] GOOGLE_REDIRECT_URI is not set. Falling back to http://localhost:3000/api/google/callback');
  }
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/google/callback'
  );
}

export function getAuthUrl(oauth2Client: ReturnType<typeof createOAuth2Client>) {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/photoslibrary.readonly',
    ],
    prompt: 'consent',
  });
}

export interface GoogleAlbum {
  id: string;
  title: string;
  productUrl: string;
  mediaItemsCount?: string;
  coverPhotoBaseUrl?: string;
  coverPhotoMediaItemId?: string;
}

export interface GooglePhoto {
  id: string;
  description?: string;
  productUrl: string;
  baseUrl: string;
  mimeType: string;
  mediaMetadata: {
    creationTime: string;
    width: string;
    height: string;
    photo?: {
      cameraMake?: string;
      cameraModel?: string;
    };
  };
  filename: string;
}

export async function listAlbums(accessToken: string): Promise<GoogleAlbum[]> {
  const response = await fetch(
    'https://photoslibrary.googleapis.com/v1/albums?pageSize=50',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  
  if (!response.ok) {
    throw new Error(`Failed to fetch albums: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.albums || [];
}

export async function listPhotosInAlbum(
  accessToken: string,
  albumId: string,
  pageToken?: string
): Promise<{ photos: GooglePhoto[]; nextPageToken?: string }> {
  const body: Record<string, unknown> = {
    albumId,
    pageSize: 100,
  };
  if (pageToken) body.pageToken = pageToken;

  const response = await fetch(
    'https://photoslibrary.googleapis.com/v1/mediaItems:search',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch photos: ${response.statusText}`);
  }

  const data = await response.json();
  return {
    photos: data.mediaItems || [],
    nextPageToken: data.nextPageToken,
  };
}

export async function listAllPhotos(
  accessToken: string,
  pageToken?: string
): Promise<{ photos: GooglePhoto[]; nextPageToken?: string }> {
  const url = new URL('https://photoslibrary.googleapis.com/v1/mediaItems');
  url.searchParams.set('pageSize', '100');
  if (pageToken) url.searchParams.set('pageToken', pageToken);

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch photos: ${response.statusText}`);
  }

  const data = await response.json();
  return {
    photos: data.mediaItems || [],
    nextPageToken: data.nextPageToken,
  };
}
