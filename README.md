# Cat Shelter Shifts

A React Native and Expo prototype for the Product Design and Development course at Savonia University of Applied Sciences.

## Features

- Schedule with Open and Filled shift status.
- Shift Details with medication-training requirements.
- Sign-up confirmation and protection against booking filled shifts.
- My Shifts for the selected sample profile.
- Vet-trip information: cat, carrier and clinic address.
- Collapsible testing controls for switching profiles and resetting bookings.

## Run the project

Install Node.js and an Expo Go version compatible with Expo SDK 58.

Download and extract the project, or clone this repository. Open a terminal in the folder containing package.json, then run:

```bash
npm install
npx expo start
```

Connect the phone and computer to the same Wi-Fi network. Open Expo Go on Android and scan the QR code shown in the terminal.

## Try the prototype

Select Show testing controls to switch between the five sample profiles.

- Retired volunteer: check Tuesday’s assignment in My Shifts.
- Volunteer driver: open Friday’s assigned vet trip.
- New volunteer: check Wednesday’s medication restriction, then book Thursday’s regular feeding shift.
- Switch to another profile after booking Thursday to check filled-shift protection.

Use Reset sample bookings before starting an independent walkthrough.

## Limitations

The app uses fictional sample data without a backend or login. Bookings last only during the current app session.

Each shift accepts one volunteer. Volunteers without medication training are blocked from medication shifts because supervised participation is outside the prototype’s scope.

The coordinator sample profile reviews the schedule and cannot sign up.
