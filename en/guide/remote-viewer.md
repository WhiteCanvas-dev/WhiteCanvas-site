# Remote Viewer

Remote Viewer is an official extension that lets you view your WhiteCanvas library from a **browser** on the same PC, or on a phone, tablet or another PC on your LAN. Nothing needs to be installed on the device you view from. Watch videos or read comics on your phone from the sofa or in bed, for example.

It is not bundled with WhiteCanvas. Install it from **Browse** in the Extension panel ([Install from the index](./extensions#browse)).

[[toc]]

::: warning For use inside your home network
Traffic is not encrypted (HTTPS is not used). Do not open a port on your router to put it on the internet. For details, read [Staying safe](#safety).
:::

## What you can do {#features}

- Browse from a source through its folders, and see what's in the current folder in [three views](#views)
- [Play videos](#video) (formats the browser can't play are converted on the PC while they are sent)
- [Read archives like comics](#comics) and view images
- [Search](#search) the whole library for folders, tags and files, also with the same syntax as the app (e.g. `tag:travel rating:4`)
- Sort
- Change ratings and tags (this can be turned off in the settings)
- [Bookmark](#bookmarks) folders you visit often, and pick up where you left off from the [history](#bookmarks)

Files can't be deleted, moved or renamed.

<Shots :items="[{ src: '/screenshots/remote-viewer/views.webp', label: 'Files / Videos / Bookshelf', ratio: 1.470 }]" />

## Getting started {#setup}

1. Install Remote Viewer from **Browse** in the Extension panel.
2. Click "Remote Viewer" in the icon bar to open its tab.
3. Turn on "**Let browsers view the library**". You can now open `http://127.0.0.1:38452/` in a browser on this PC.
4. To view from a phone or tablet, turn on "**Share on the LAN**" and click "**Save and apply**".
5. Scan the **QR code** shown under Connect with your phone's camera to sign in right away. For devices that can't scan the QR code, you can also set a password.

Signed-in devices are listed in the tab, and you can sign them out one by one or all at once.

::: tip If your phone can't connect
- The first time you share on the LAN, Windows Firewall asks which networks to allow. Choose "**Private networks**" only.
- If the network your PC is connected to is set to "Public", it can't connect. Set it to "Private" in Windows Settings.
- If security software is installed, its firewall blocks connections instead of Windows (and Windows does not ask). Trust the current network in that software, or allow incoming TCP on the port (38452 by default).
- Check that your phone and PC are on the same network (the same Wi-Fi).
:::

<Shots :items="[{ src: '/screenshots/features/remote-viewer-tab.webp', label: 'The tab inside the app' }]" />

## Settings {#settings}

Set these in the Remote Viewer tab inside the app.

| Setting | What it does | Default |
|------|------|------|
| Let browsers view the library | Start / stop the server | Off |
| Share on the LAN | Off: only this PC can connect. On: devices on the same network can connect too | Off |
| Port | The port to listen on | 38452 |
| Sources to share | Share only the selected sources (all of them if none are selected) | All |
| Tags to hide | Items with these tags are left out of lists and never served | None |
| Allow changing ratings and tags from the browser | When off, view only | On |
| Sign-in lifetime (days) | Days since last use. 0 means no limit | 30 |
| Downscale images larger than (long edge, px) | Larger images are sent as a smaller copy | 4096 |

"**Video conversion**" in the same tab decides how videos the browser can't play are handled ([Videos](#video)).

The browser has **settings for that device only** too ("Settings" in the sidebar).

| Setting | Choices |
|------|------|
| Skip forward / back | 5 / 10 / 15 / 30 s |
| Pages to jump with the corners | 3 / 5 / 10 / 20 |
| Page turn animation | On / Off (On by default) |
| Tap area for turning pages | 15 / 20 / 25 / 30% |
| Start screen | Files / Videos / Bookshelf / Where you left off |
| Thumbnail size in lists | Small / Medium / Large |

## Three views {#views}

Browse from a source through its folders, and see what's in the current folder in three views. Switching views keeps you in the same place.

| View | What it shows |
|------|------|
| **Files** | Folders and all files. Switch between a list (size and modified date) and a grid |
| **Videos** | Folders and videos as 16:9 thumbnails, like a video site |
| **Bookshelf** | Folders, archives and images, like a bookshelf |

- The search box above the list filters the current screen: inside a folder, the folders and files directly in it; in the list of sources, the source names. Inside a folder you can also use the app's [search syntax](./browsing#search-syntax). To search the whole library, use [Search all](#search).
- The browser's back and forward (on a phone, swiping from the edge of the screen) take you to the folder or screen you were on before. Switching views, searching and sorting are not steps in the history; going back keeps the current view.
- You can sort too.

## Search all {#search}

To search the whole library, click "**Search all**" in the sidebar or the magnifying glass at the top right.

- Items whose names contain what you typed appear in sections: **folders → tags → files**. It searches file names, folder names and tags, and the app's syntax (`tag:travel rating:4` and so on) works too.
- Click a folder to go to it, a tag to show only files with that tag, or a file to open it.
- The browser's back button returns you to the results.
- Folders in sources that aren't in "Sources to share", and tags in "Tags to hide", don't appear.

## Videos {#video}

- **Continue**: For a video you watched partway, choose "Continue (12:34 / 45:00)" or "From the start" before it opens. There is one record per video, shared between your phone and PC.
- **Previous / next and repeat**: Move between the videos of the current list with previous video and next video. Repeat can be off, all or one.
- **Controls**: Tap the middle of the screen to show the close button and file name at the top, pause / play in the middle, and the controls at the bottom (they hide after a while during playback).
- **Seeking and volume**:
  - On a phone, swipe left or right to seek, and up or down for the volume. **Double-tap** the right or left side of the screen to skip forward / back 5 seconds (keep tapping to skip more; the number of seconds can be changed in the settings).
  - On a PC, scroll the wheel or touchpad sideways to seek, and up or down for the volume. On the keyboard, ← / → seek, ↑ / ↓ change the volume, and Space plays / pauses.
- **Picture in picture**: The button to the left of full screen keeps the video small in a corner of the screen while you go back to the list.
- **Full screen**: On iPhone, full screen expands the player to fill the screen. You can still swipe to seek and change the volume there.

### Videos the browser can't play {#transcode}

Containers and formats the browser can't play (TS, AVI, MKV, HEVC and so on) are converted to H.264 on the PC while they are sent. You can seek anywhere, and converted parts are kept, so a second viewing doesn't convert again.

- Under "Video conversion" in the Remote Viewer tab inside the app, choose which videos to convert (only ones the browser can't play / all), the resolution, the quality and how much to keep. The defaults are: only ones the browser can't play, 1080p, Standard, up to 10 GB.
- The PC does the conversion while you watch, so it puts more load on the PC (it uses the GPU if there is one).
- Converted parts are kept up to the limit; beyond it, the least recently watched are removed.
- If the PC has no usable H.264 encoder (NVIDIA, AMD or Windows Media Foundation), the video shows "can't be played".

<Shots :items="[{ src: '/screenshots/remote-viewer/players.webp', label: 'Video player, comic viewer and menu', ratio: 1.470 }]" />

## Comics (archives) and images {#comics}

Opening an archive lets you read it like a comic.

- **Turning pages**: Swipe, or tap the left or right edge of the screen. Moving a page sideways with your finger turns it like paper, following your finger (let go after turning it far enough and it turns; a little and it goes back. The animation can be turned off in the settings).
- **Right to left / left to right, two pages**: Can be switched. By default they follow the app's viewer settings.
- **Continue reading**: For an archive with a saved position, choose "Continue (22 / 195)" or "From the start" before it opens. There is one record per archive, shared across devices.
- **Controls and the page list**: When opened, only the page is shown. Tap the middle to show the controls at the top and bottom, the close button, and the page list (in a row just above the bottom bar). Tap anywhere again to hide them.
  - Scroll the page list sideways and tap a page to go to it.
  - Moving the bottom bar moves the list there while the page shown stays the same. Tap the list to go to that page.
- **Jumping with the corners**: Tap the bottom-left or bottom-right corner of the screen to go forward / back 5 pages (the direction follows the reading direction; the number of pages can be changed in the settings).
- **Current position**: While reading, the current position (25 / 63) is shown at the bottom left.
- **Full screen**: Use the button at the top right or the F key (not available in Safari on iPhone; use the [home screen app](#ios-home) below instead).

Opening an **image** lets you flip through just the images of that folder in the same viewer as archives (in the order the list is sorted). Large images are sent as a smaller copy, and "View original" shows the original. If you viewed an image in that folder before, choose "Continue" or "From this image" before it opens.

## Bookmarks and history {#bookmarks}

- **Bookmarks**: Bookmark a folder you visit often with the ☆ at the right end of the breadcrumb. Click "Bookmarks" in the sidebar to see the list and open them from there. Your phone and PC show the same bookmarks.
  - Bookmarks can be organized into **folders**, and folders can contain folders (up to 5 levels).
  - Press and hold an item (or, with a mouse, hold the button and move) to pick it up. Drop it on a folder to move it inside, or above or below another item to place it before or after.
  - Deleting a folder moves the folders and bookmarks inside it up one level.
- **History**: Click "History" in the sidebar to see the files opened in the browser, newest first (20 items). Click one to go to its folder and open it. "All / Videos / Images / Archives" shows one kind at a time; × removes an item, and "Clear history" removes them all.

## Using it like an app on iPhone {#ios-home}

Open Remote Viewer in Safari and choose "Add to Home Screen" from the share button. Then you can open it from the icon on the home screen, without the address bar (video full screen uses the whole screen too).

- When opened from the home screen, it may not share your Safari sign-in. If the sign-in page appears, sign in with the password, or open "Sign in by pasting the QR code URL" and paste the QR code URL your camera read (long-press it to copy).
- Picture in picture is not available in the home screen app (an iOS limitation). Open it in Safari to use it.

## Staying safe {#safety}

- **Use it only inside your home network.** Traffic on your LAN is not encrypted (HTTPS is not used). Do not open a port on your router to put it on the internet.
- **Allow only "Private networks" in the firewall.** As long as "Public" isn't allowed, it can't be reached on cafe Wi-Fi and similar networks, so it can't be viewed while you are out.
- **Don't show the QR code to others.** Anyone who knows the QR code (the sign-in URL) can sign in. If it leaks, "**New QR code**" makes the old one stop working.
- **Passwords** are stored hashed in the OS credentials. Don't reuse a password from another service. After 5 wrong tries in a row, that device can't sign in for 15 minutes.
- **If there are things you don't want shown**, narrow it down with "Sources to share" and "Tags to hide". Items with a hidden tag are left out of lists and never served.
- **To prevent changes**, turn off "Allow changing ratings and tags from the browser".
- When you don't use it, you can leave "Let browsers view the library" off. Signed-in devices can be signed out from the tab at any time.
- There is no way to download files from the browser.

## Related pages

- [Official Extensions](/en/official-extensions) — official extensions that aren't bundled
- [Installing Extensions](./extensions) — installing, updating and managing
- [Videos that can't be played](./viewer#unplayable-videos) — video formats the app can't play by itself
