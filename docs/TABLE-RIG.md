# Table rig: laptop, TV, and the Cheese Block

How the gaming table is wired for a session, and how to set it up the first time.  One Foundry license, one Foundry server.  Do the steps in order.  Each step ends with a check, so you know it worked before moving on.

*Draft started 2026-12-04.  Steps are added as Nathan works through them.*

## The hardware

| Machine | What it is | What it runs |
| --- | --- | --- |
| **GM laptop** | Asus ROG Zephyrus G15 (GA502IV), Linux Mint 22.3, 16 GB | The Foundry server, your Foundry GM tab, the OMNISCREEN control page, and the OMNISCREEN TV window |
| **Big TV** | 65 inch TV, HDMI second monitor on the laptop | The OMNISCREEN TV window, fullscreen |
| **Cheese Block** | Beelink Mini S12 (Intel N95), 16 GB, 500 GB, under the table | One browser window, logged in to Foundry as the **Table** player |
| **Table monitors** | Two Kado 15.6 inch portable monitors, 1920 x 1080 each, side by side | The Cheese Block's browser, stretched across both as one 3840 x 1080 picture |

**Beast is the master copy.**  You prep on Beast and copy the Foundry Data folder to the laptop before a session.

## How it fits together

```
          65" TV  <--HDMI--  GM LAPTOP  --Ethernet--  travel router  --Ethernet--  CHEESE BLOCK  --2x HDMI-->  table monitors
                             Foundry server                                        browser: Table player
                             GM tab + control page                                 http://<laptop>:30000
```

- Everything OMNISCREEN does happens on the laptop, at `http://localhost:30000`, the same as on Beast.
- The Cheese Block doesn't need OMNISCREEN.  It is a plain Foundry player that happens to sit under the table.
- Foundry doesn't need the internet during a session.  It only needs the laptop and the Cheese Block to see each other.

## Before you start: three things to check

1. **Laptop video:** plug the TV into the laptop's HDMI port at home and make sure Mint shows a second screen (Mint menu > **Display**).  On this laptop the HDMI port may be wired to the NVIDIA card, so if the TV stays black, open **Driver Manager** and make sure the recommended NVIDIA driver is installed.
2. **Ethernet ports:** look for an Ethernet jack on the laptop and on the Cheese Block (the Beelink has one).  If the laptop has none, a USB Ethernet adapter works.
3. **Cheese Block OS:** Beelink ships these with Windows 11.  This guide assumes the Cheese Block runs Linux Mint, because spanning one browser window across two monitors is much easier on Mint.  See step 5.

## Step 1: Install Foundry on the laptop

*To be written once the checks above are done.*  Same as Beast: Foundry v13 build 13.351, Linux portable version, unpacked to `~/foundryvtt`, your license key entered on first launch.  Don't take the v14 update.

## Step 2: Copy the Data folder from Beast

*To be written.*  Close Foundry on both machines first.  Copy `~/.local/share/FoundryVTT/Data` from Beast to the same place on the laptop (USB stick is fine).  The OMNISCREEN module comes along inside it.

**Watch out:** the world changes during a session (damage, heat, who is wrecked).  Those changes live on the laptop.  Copy the laptop's Data folder back to Beast after each session, before you prep again, or the next copy from Beast wipes them out.

## Step 3: Network

*To be written.*  Recommended: a small travel router, with the laptop and the Cheese Block both plugged into it by cable.  Store Wi-Fi often blocks devices from seeing each other, and a cable can't drop in the middle of a fight.  The router gives the laptop a fixed address, so the Cheese Block's bookmark never changes.

## Step 4: Table user on the Cheese Block

*To be written.*  Browser to `http://<laptop address>:30000`, log in as **Table**.  Press **Esc** once it loads, because Foundry selects every token Table owns.

## Step 5: Stretch the table view across both monitors

*To be written.*  Browser fullscreen (F11) only fills one monitor.  On Mint the two monitors become one wide desktop, and the browser window is opened at 3840 x 1080 with no border.

## Step 6: Laptop for the session

*To be written.*  Plugged in, wired, no sleep, no screen lock.  Foundry GM tab, control page, and TV window, all in one browser, the same as [FOUNDRY.md](FOUNDRY.md).

## Step 7: Dry run

*To be written.*  A checklist for the table before players sit down.
