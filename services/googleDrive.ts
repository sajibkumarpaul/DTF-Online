import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const driveAuth = getAuth(app);

// Provider with Google Drive File scope
const driveProvider = new GoogleAuthProvider();
driveProvider.addScope('https://www.googleapis.com/auth/drive.file');
driveProvider.setCustomParameters({
  prompt: 'select_account'
});

// In-memory token cache
let cachedAccessToken: string | null = null;
let isSigningIn = false;

export interface DriveFolder {
  id: string;
  name: string;
  webViewLink: string;
}

export interface DriveUploadedFile {
  id: string;
  name: string;
  webViewLink: string;
  webContentLink?: string;
  size?: number;
  mimeType?: string;
}

/**
 * Initialize Google Drive auth state listener
 */
export const initDriveAuth = (
  onAuthSuccess?: (user: FirebaseUser, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(driveAuth, async (user) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export interface SignInResult {
  user: FirebaseUser | null;
  accessToken: string | null;
  cancelled?: boolean;
  error?: string;
}

/**
 * Trigger Google popup sign-in to obtain access token for Google Drive
 */
export const googleDriveSignIn = async (): Promise<SignInResult> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(driveAuth, driveProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      return {
        user: result.user,
        accessToken: null,
        error: 'Failed to obtain Google Drive access token from authentication.'
      };
    }

    cachedAccessToken = credential.accessToken;
    return { 
      user: result.user, 
      accessToken: cachedAccessToken,
      cancelled: false 
    };
  } catch (error: any) {
    if (
      error.code === 'auth/popup-closed-by-user' ||
      error.code === 'auth/cancelled-popup-request' ||
      error.message?.includes('popup-closed-by-user')
    ) {
      // User simply closed the popup without signing in
      return {
        user: null,
        accessToken: null,
        cancelled: true,
        error: 'Sign-in popup was closed.'
      };
    }

    if (error.code === 'auth/popup-blocked') {
      return {
        user: null,
        accessToken: null,
        cancelled: true,
        error: 'Popup was blocked by the browser. Please allow popups for this site.'
      };
    }

    console.warn('Google Drive sign-in notice:', error.message || error);
    return {
      user: null,
      accessToken: null,
      error: error.message || 'Google Drive authentication could not be completed.'
    };
  } finally {
    isSigningIn = false;
  }
};

/**
 * Get the currently cached access token
 */
export const getDriveAccessToken = (): string | null => {
  return cachedAccessToken;
};

/**
 * Log out and clear cached token
 */
export const googleDriveSignOut = async () => {
  await driveAuth.signOut();
  cachedAccessToken = null;
};

/**
 * Find or create a master folder in Google Drive (e.g. "SellPoint DTF Orders")
 */
export const ensureMasterFolder = async (
  token: string, 
  masterFolderName: string = 'SellPoint DTF Orders'
): Promise<DriveFolder> => {
  // 1. Search for existing master folder
  const query = encodeURIComponent(
    `name = '${masterFolderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,webViewLink)`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!searchRes.ok) {
    const errText = await searchRes.text();
    console.warn('Failed to query master folder:', errText);
  } else {
    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0];
    }
  }

  // 2. Create master folder if not found
  const createRes = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: masterFolderName,
      mimeType: 'application/vnd.google-apps.folder'
    })
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Failed to create master Google Drive folder: ${errText}`);
  }

  return await createRes.json();
};

/**
 * Find or create a folder with the Customer's Name
 */
export const findOrCreateCustomerFolder = async (
  token: string,
  customerName: string,
  parentFolderId?: string
): Promise<DriveFolder> => {
  const sanitizedName = customerName.trim() || 'DTF Customer Order';
  
  // Search for existing folder with this name
  let query = `name = '${sanitizedName.replace(/'/g, "\\'")}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  if (parentFolderId) {
    query += ` and '${parentFolderId}' in parents`;
  }
  
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,webViewLink)`;
  
  try {
    const searchRes = await fetch(searchUrl, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (searchRes.ok) {
      const data = await searchRes.json();
      if (data.files && data.files.length > 0) {
        return data.files[0];
      }
    }
  } catch (err) {
    console.warn('Folder search error, falling back to create:', err);
  }

  // Create folder
  const folderMetadata: any = {
    name: sanitizedName,
    mimeType: 'application/vnd.google-apps.folder'
  };

  if (parentFolderId) {
    folderMetadata.parents = [parentFolderId];
  }

  const createRes = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(folderMetadata)
  });

  if (!createRes.ok) {
    const errData = await createRes.text();
    throw new Error(`Failed to create customer folder in Google Drive: ${errData}`);
  }

  return await createRes.json();
};

/**
 * Upload a file directly to the customer's folder in Google Drive using multipart upload
 */
export const uploadFileToCustomerFolder = async (
  token: string,
  file: File | Blob,
  fileName: string,
  folderId: string,
  mimeType: string = 'application/octet-stream'
): Promise<DriveUploadedFile> => {
  const boundary = `-------SellPoint_Drive_Boundary_${Date.now()}`;
  
  const metadata = {
    name: fileName,
    parents: [folderId]
  };

  const metadataPart = new Blob([
    `--${boundary}\r\n`,
    'Content-Type: application/json; charset=UTF-8\r\n\r\n',
    JSON.stringify(metadata),
    `\r\n--${boundary}\r\n`,
    `Content-Type: ${mimeType || 'application/octet-stream'}\r\n\r\n`
  ], { type: 'text/plain' });

  const endPart = new Blob([`\r\n--${boundary}--`], { type: 'text/plain' });

  const multipartBody = new Blob([metadataPart, file, endPart], {
    type: `multipart/related; boundary=${boundary}`
  });

  const uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink,size,mimeType';

  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: multipartBody
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google Drive upload failed: ${errorText}`);
  }

  return await response.json();
};
