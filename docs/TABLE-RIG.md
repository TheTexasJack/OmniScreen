# Table rig: laptop, TV, and the Cheese Block

How the gaming table is wired for a session, and how to set it up the first time.  One Foundry license, one Foundry server.  Do the steps in order.  Each step ends with a check, so you know it worked before moving on.

*Draft started 2026-12-04.  Steps are filled in as Nathan works through them.  Written so far: steps 1 and 3.  Status on 2026-12-05: setup still pending.  Nathan is building the REMNANT scenes and NPCs on Beast first, then the Data folder goes to the laptop.  Hardware was proven with Roll20 at Jarrett's table, so this guide only covers what Foundry adds.*

## The hardware

| Machine | What it is | What it runs |
| --- | --- | --- |
| **GM laptop** | Asus ROG Zephyrus G15 (GA502IV), Linux Mint 22.3, 16 GB | The Foundry server, your Foundry GM tab, the OMNISCREEN control page, and the OMNISCREEN TV window |
| **Big TV** | 65 inch TV, HDMI second monitor on the laptop | The OMNISCREEN TV window, fullscreen |
| **Cheese Block** | Beelink Mini S12 (Intel N95), Linux Mint, 16 GB, 500 GB, under the table | One browser window, logged in to Foundry as the **Table** player |
| **Table monitors** | Two Kado 15.6 inch portable monitors, 1920 x 1080 each, side by side | The Cheese Block's browser, stretched across both as one 3840 x 1080 picture |

**Beast is the master copy.**  You prep on Beast and copy the Foundry Data folder to the laptop before a session.

## How it fits together

```
          65" TV  <--HDMI--  GM LAPTOP  --Ethernet--  Asus router  --Ethernet--  CHEESE BLOCK  --2x HDMI-->  table monitors
                             Foundry server                                        browser: Table player
                             GM tab + control page                                 http://<laptop>:30000
```

- Everything OMNISCREEN does happens on the laptop, at `http://localhost:30000`, the same as on Beast.
- The Cheese Block doesn't need OMNISCREEN.  It is a plain Foundry player that happens to sit under the table.
- Foundry doesn't need the internet during a session.  It only needs the laptop and the Cheese Block to see each other.

## What is already proven, and what is new

The hardware already works: the TV on the laptop, the Cheese Block spanning both table monitors, and power under the table were all tested at Jarrett's table with Roll20.  Both the laptop and the Cheese Block run Linux Mint.

What is new with Foundry:

- **Foundry runs on the laptop.**  Roll20 lived on the internet.  Foundry lives on your laptop, so the laptop has to be on and running Foundry for the table to work.
- **The Cheese Block talks to the laptop directly.**  With Roll20, both machines only needed the internet.  With Foundry, the Cheese Block has to reach the laptop over the store network.  This is the one part that has never been tested, and store Wi-Fi often blocks it (step 3).
- **The Table view is a Foundry player login** in the same spanned browser window you used for Roll20.

## Step 1: Install Foundry on the laptop

Same version as Beast: **v13, build 13.351**.  The world and the Lancer system were built on that build, so the laptop has to match.  Don't take the v14 update.

1. On the laptop, open Firefox and log in at https://foundryvtt.com.  Click your name, then **Purchased Licenses**.
2. Under the download section, pick **Version 13**, build **13.351**, operating system **Linux**, and download the zip.  Use the same choice you made on Beast.
3. Open the Terminal (Ctrl+Alt+T) and make the folder, the same place as on Beast:

   ```
   mkdir -p ~/foundryvtt
   ```

4. Unzip the download into it.  If the file landed in Downloads, this line does it (the `*` matches the version in the file name):

   ```
   unzip ~/Downloads/FoundryVTT-*.zip -d ~/foundryvtt
   ```

5. Start Foundry:

   ```
   ~/foundryvtt/foundryvtt
   ```

6. Foundry asks for your license key.  Copy it from the same **Purchased Licenses** page and accept the agreement.  One license can be installed on more than one computer you own.  Just don't run Foundry on Beast and the laptop at the same time.
7. Close Foundry for now.  Don't make a world or install a system on the laptop, because step 2 brings everything over from Beast.

**Check:** Foundry opens on the laptop, takes the key, and shows the setup screen with no worlds.  The version number at the bottom says 13.351.

## Step 2: Copy the Data folder from Beast

*To be written.*  Close Foundry on both machines first.  Copy `~/.local/share/FoundryVTT/Data` from Beast to the same place on the laptop (USB stick is fine).  The OMNISCREEN module comes along inside it.

**Watch out:** the world changes during a session (damage, heat, who is wrecked).  Those changes live on the laptop.  Copy the laptop's Data folder back to Beast after each session, before you prep again, or the next copy from Beast wipes them out.

## Step 3: Network (your old Asus router)

The table gets its own little network: your older Asus home router, with the laptop and the Cheese Block both plugged into it by cable.  It doesn't need the internet, so nothing plugs into its WAN (internet) port.  A travel router would work too, but most only have one LAN port.

Do this at home once, and it works the same at the store.

1. Plug the router into power.  Cable the laptop into a LAN port and the Cheese Block into another LAN port.
2. On the laptop, open Firefox to the router's page (usually `http://192.168.50.1` or `http://router.asus.com`, it's printed on the sticker underneath) and log in.
3. Give the laptop a fixed address: **LAN** > **DHCP Server** > **Manually Assigned IP**.  Pick the laptop from the list, keep the address it offers, press the **+** and then **Apply**.  Write that address down.  It's the laptop's address from now on.
4. **Keep the laptop's internet (optional).**  If the laptop is also on store Wi-Fi, Mint may try to reach the internet through the router cable and find nothing.  To stop that: Mint menu > **Network**, click the gear on the **Wired** connection, **IPv4** tab, tick **Use this connection only for resources on its network**, **Apply**.  Do the same on the Cheese Block if you want it online too.  Foundry itself doesn't need the internet during a session.

**Check:** on the Cheese Block, open Firefox and go to `http://<laptop address>:30000` with Foundry running on the laptop.  You should see Foundry's login screen.  If you do, the store's Wi-Fi no longer matters.

## Step 4: Table user on the Cheese Block

*To be written.*  Browser to `http://<laptop address>:30000`, log in as **Table**.  Press **Esc** once it loads, because Foundry selects every token Table owns.

## Step 5: The table view across both monitors

*To be written.*  Use the same spanned browser window that worked for Roll20, pointed at Foundry instead.  Then set Foundry's own display options for the table (hide the sidebar, scale, performance mode for the N95).

## Step 6: Laptop for the session

*To be written.*  Plugged in, wired, no sleep, no screen lock.  Foundry GM tab, control page, and TV window, all in one browser, the same as [FOUNDRY.md](FOUNDRY.md).

## Step 7: Dry run

*To be written.*  A checklist for the table before players sit down.
