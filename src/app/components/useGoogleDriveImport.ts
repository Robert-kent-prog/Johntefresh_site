declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';
const APP_ID = import.meta.env.VITE_GOOGLE_APP_ID || '';
const SCOPES = 'https://www.googleapis.com/auth/drive.readonly';

let gisLoaded = false;
let gapiLoaded = false;
let pickerInited = false;
let tokenClient: any = null;
let accessToken = '';

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src=\"${src}\"]`);
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

async function initPicker() {
  if (pickerInited) return;

  await Promise.all([
    loadScript('https://apis.google.com/js/api.js'),
    loadScript('https://accounts.google.com/gsi/client'),
  ]);

  window.gapi.load('client:picker', async () => {
    await window.gapi.client.load('https://www.googleapis.com/discovery/v1/apis/drive/v3/rest');
    gapiLoaded = true;
  });

  gisLoaded = true;
  pickerInited = true;
}

function waitUntilReady(): Promise<void> {
  return new Promise((resolve, reject) => {
    let checks = 0;
    const timer = window.setInterval(() => {
      checks += 1;
      if (gapiLoaded && gisLoaded) {
        window.clearInterval(timer);
        resolve();
      }
      if (checks > 60) {
        window.clearInterval(timer);
        reject(new Error('Google API initialization timed out.'));
      }
    }, 100);
  });
}

async function fetchDriveFile(fileId: string, token: string) {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to download selected Drive file.');
  }

  const blob = await response.blob();
  return new File([blob], `drive-bot-${fileId}.xml`, { type: blob.type || 'text/xml' });
}

export async function openGoogleDrivePicker(): Promise<File[]> {
  if (!CLIENT_ID || !API_KEY || !APP_ID) {
    throw new Error('Google Drive import requires VITE_GOOGLE_CLIENT_ID, VITE_GOOGLE_API_KEY, and VITE_GOOGLE_APP_ID.');
  }

  await initPicker();
  await waitUntilReady();

  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: '',
    });
  }

  return new Promise((resolve, reject) => {
    tokenClient.callback = async (resp: any) => {
      if (resp.error) {
        reject(new Error(resp.error));
        return;
      }

      accessToken = resp.access_token;
      const docsView = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS)
        .setIncludeFolders(false)
        .setSelectFolderEnabled(false)
        .setMimeTypes('text/xml,application/json,text/plain');

      const picker = new window.google.picker.PickerBuilder()
        .setDeveloperKey(API_KEY)
        .setAppId(APP_ID)
        .setOAuthToken(accessToken)
        .addView(docsView)
        .setTitle('Select bot files from Google Drive')
        .setCallback(async (data: any) => {
          if (data.action === window.google.picker.Action.PICKED) {
            try {
              const files = await Promise.all(
                (data.docs || []).map((doc: any) => fetchDriveFile(doc.id, accessToken)),
              );
              resolve(files);
            } catch (error: any) {
              reject(error);
            }
          }

          if (data.action === window.google.picker.Action.CANCEL) {
            resolve([]);
          }
        })
        .build();

      picker.setVisible(true);
    };

    tokenClient.requestAccessToken({ prompt: accessToken ? '' : 'consent' });
  });
}
