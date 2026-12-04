# Mirror Fit · AI Trial Room

Choose a garment design, photograph the fabric, photograph the customer, and get back a picture of the customer wearing that design made in that fabric.

It is free to run: no AI API key and no billing. The browser sends the two photos straight to public AI demo servers on Hugging Face and shows the picture that comes back. The site keeps store logins and nothing else: no photos and no pictures.

## Progress

As of 4 December 2026.

| Part | Where it stands |
| --- | --- |
| Website | Live at https://ai-trial-room-three.vercel.app. Sign-in, the admin page, the design catalogue, the fabric step and the try-on all work. Checked on a laptop (Chromium) and at phone size (WebKit). |
| Android app | Version 1.0.0 is built and signed as a release APK. Tested on an Android 15 emulator: sign-in, designs, own fabric photo, the camera, one real try-on, the share sheet and the Back button. Not yet run on a real phone, and not on the Play Store. |
| iPhone and iPad app | The project builds and the release version compiles. Tested in the simulator on an iPhone and an iPad (iOS 18.6): sign-in, designs, own fabric photo, the camera, one real try-on and the share sheet. Not signed yet, so it has not run on a real iPhone and is not on TestFlight. |

Still to do:

- Sign the iPhone app with an Apple developer account and upload it to TestFlight.
- Run both apps on real phones.
- Confirm a real try-on of trousers made from a fabric photo. The code path is there, but the free allowance had run out on the day it was to be checked.
- Store listings on the Play Store and the App Store, if the apps are to be public.
- Live video try-on, which was asked for as a later step and is not started.

## Logins

The trial room is behind a sign-in. There is no registration: a store asks for a login from the sign-in screen (name, store, phone), and we create it.

- `/admin` lists the requests and the stores that have a login. It opens with the admin key.
- Creating a login makes a password and shows it once, with a ready WhatsApp message for the store. A login can be turned off, given a new password, or deleted. Turning it off or resetting the password signs the store out everywhere.
- Logins and requests are small JSON files in a private Vercel Blob store. Passwords are stored hashed.

Environment variables on Vercel: `BLOB_READ_WRITE_TOKEN` (added by the Blob store), `ADMIN_KEY` and `SESSION_SECRET` (each 24 characters or more). For local work, `vercel env pull` brings the Blob token; add the other two to `.env.local` yourself.

The sign-in keeps other people out of the app. The try-on itself still runs between the browser and the public demo servers.

## Garment, fabric, customer, result

The trial room has four parts. On a wide screen they sit side by side and nothing scrolls; on a phone they are four steps with the main button always at the bottom.

1. **The garment.** A catalogue of designs: five each of shirts, T-shirts, jackets and trousers, for men and for women. A design is a cut, not a finished garment: classic collar, mandarin collar, Nehru jacket, pleated trousers and so on.
2. **The fabric.** A photo of the store's own fabric, taken or uploaded, or one of twelve samples. The moment a fabric is chosen, every design in the catalogue is shown made in it. A slider sets how big the fabric's pattern sits on the garment.
3. **The customer.** A photo, taken or uploaded.
4. **The fitted look.** The customer wearing that design in that fabric.

### How a fabric becomes a garment

This happens in the browser, in `src/lib/fabric.ts`, and costs nothing. Each design is a template: a picture whose transparency is the garment's outline and whose grey levels are its folds, seams and buttons. The fabric photo is evened out, mirrored so it repeats without a seam, laid across the picture, multiplied by the template and cut to its outline. That picture is what goes to the try-on server as the garment.

- Designs are listed in `src/lib/catalogue.ts`; their templates are in `public/designs/` (768 x 1024, with half-size copies in `thumb/`).
- To add a design, photograph or generate one plain medium-grey garment laid flat on white, run `python3 tools/make-design-template.py photo.jpg men-shirt-6`, and add a line to the list.
- The sample fabrics in `public/fabrics/` were drawn by a script, and the design templates were made from computer-generated photos of plain grey garments. Neither shows a real product of any brand.

## The free limit

The demo servers give each network (IP address) a free allowance of GPU time per day. Measured on 24 Nov 2026 it was 180 seconds, and one top used about 20 seconds of it. Everyone on the same Wi-Fi shares the allowance; a phone on mobile data has its own.

A try-on is refused once less allowance is left than the server asks for up front: 60 seconds for tops (IDM-VTON) and 90 seconds for trousers, skirts and dresses (OOTDiffusion, measured on 27 Nov 2026). That should work out to about six tops a day per network, or fewer when trousers are in the mix; the figures are estimated from these numbers, not counted.

When the allowance runs out the site says so and, where the server gives one, shows the time until it resets.

## The phone apps

The Android and iPhone apps are the same pages, packed with Capacitor. `npm run build:app` exports the pages as plain files (the API stays on the website, which the apps call) and copies them into `android/` and `ios/`.

- Android: `cd android && ./gradlew assembleRelease` with Java 21. The release key is not in the repository: `android/keystore.properties` (not committed) points to it.
- iPhone: open `ios/App/App.xcworkspace` in Xcode, choose the team under Signing, and archive. Minimum iOS is 15. The app stays in light appearance, and stays upright on an iPhone; on an iPad it turns.
- In the apps, the result has Save or share in place of Download, and Android's Back button closes the camera, then steps back, then leaves the app.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The camera only works on `localhost` or over HTTPS.

## Deploy

A standard Next.js app. It needs the three environment variables listed under Logins. Pushing to `main` redeploys it on Vercel.

## How it works

| Path | Role |
| --- | --- |
| `src/components/TrialRoom.tsx` | The trial room: the four panes, the steps on a phone, the result |
| `src/components/CameraModal.tsx` | In-browser camera with a 3:4 viewfinder |
| `src/lib/image.ts` | Shrinks photos in the browser before they are sent, and tidies the result |
| `src/lib/garments.ts` | Garment types and which garment area each maps to |
| `src/lib/catalogue.ts`, `src/components/GarmentPane.tsx` | The designs and the pane that shows them |
| `src/lib/fabric.ts`, `src/components/FabricPane.tsx`, `DesignPreview.tsx` | Turning a fabric photo into a garment, and the fabric step |
| `src/components/PhotoButtons.tsx` | Camera and upload buttons, used for the customer and for the fabric |
| `src/lib/tryon.ts` | Calls the demo servers with `@gradio/client` |

Three servers are used. Each garment goes to the first one in its row, and to the next if that one fails:

| Garments | First | Then |
| --- | --- | --- |
| Tops | [yisol/IDM-VTON](https://huggingface.co/spaces/yisol/IDM-VTON) | [levihsu/OOTDiffusion](https://huggingface.co/spaces/levihsu/OOTDiffusion), then [franciszzj/Leffa](https://huggingface.co/spaces/franciszzj/Leffa) |
| Trousers, skirts, dresses | levihsu/OOTDiffusion | franciszzj/Leffa |

IDM-VTON and OOTDiffusion are licensed CC BY-NC-SA 4.0 (non-commercial); Leffa is MIT. Leffa asks for the whole day's allowance for one run, so it rarely gets to run and is only a last resort.

These are other people's public demos. They can be slow, queued, changed or taken offline without notice, and the two non-commercial licences do not allow commercial use.

## Photo tips

- Person: one person, standing straight, facing the camera, head to hips in view.
- Fabric: flat and close, filling the frame, in even light. A crease or a shadow in the photo will repeat across the garment.
