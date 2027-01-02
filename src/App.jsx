import React, { useState, useEffect } from "react";
import { Bike, Car, Bus, MapPin, ArrowRight, Check, X, User, Plus, Clock, Users as UsersIcon, Loader2, MessageCircle, Send, Star, ShieldCheck, Flag, Ban, LayoutDashboard, Home, Search, Inbox, PackageSearch, Filter, Wallet, ClipboardList, Lightbulb, Menu, Navigation, Smartphone, Laptop, MoreVertical, Share, PlusSquare, Download, Globe, Gift, Trophy, Copy, Instagram, Facebook, HeartHandshake, Calendar } from "lucide-react";
import { db, auth, googleProvider } from "./firebase.js";
import { collection, onSnapshot, addDoc, updateDoc, doc, deleteDoc, setDoc, getDoc, arrayUnion, query, where, writeBatch } from "firebase/firestore";
// Notifications code is loaded only when needed, so the first screen opens faster.
const loadMessaging = () => import("firebase/messaging");
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, updateProfile, signInWithCredential, GoogleAuthProvider } from "firebase/auth";

const COLORS = {
  night: "#1B2A4A",
  amber: "#F2A340",
  sand: "#FAF6EF",
  teal: "#2E8B7E",
  coral: "#E85D4E",
  charcoal: "#26272B",
  muted: "#8A8F9C",
  line: "#E4DFD3",
};

const VEHICLE_META = {
  bike: { icon: Bike, label: "Bike" },
  car: { icon: Car, label: "Car" },
  bus: { icon: Bus, label: "Bus" },
};

const TRANSLATIONS = {
  en: {
    tagline: "One route, everyone together. From bike to bus — share your route.",
    continueGoogle: "Continue with Google",
    signOut: "Sign out",
    login: "Login",
    imRider: "I'm a Rider",
    imOwner: "I'm a Vehicle Owner",
    loginNote: "You don't need to log in to browse. You'll be asked to log in with Google when you book or post.",
    safetyLink: "Read Safety & Disclaimer",
    installApp: "📲 Install App (Home Screen)",
    installGuideTitle: "Install the Margshri app in 10 seconds",
    installGuideSub: "No Play Store needed. Install straight from the website, works like a real app.",
    tabAndroid: "Android",
    tabIphone: "iPhone",
    tabLaptop: "Laptop / PC",
    andStep1: "Open margshri.in in Chrome",
    andStep2: "Tap the 3-dot menu (⋮) at the top right",
    andStep3: "Tap \"Add to Home screen\" or \"Install app\", then \"Install\"",
    iosStep1: "Open margshri.in in Safari",
    iosStep2: "Tap the Share button (square with an arrow) at the bottom",
    iosStep3: "Scroll down, tap \"Add to Home Screen\", then \"Add\"",
    pcStep1: "Open margshri.in in Chrome or Edge",
    pcStep2: "Click the install icon (⊕) at the right end of the address bar",
    pcStep3: "Click \"Install\". Margshri opens in its own window, and an icon is added to your desktop",
    installNow: "Install now",
    installDone: "The Margshri icon will appear on your home screen. Tap it to open the app.",
    installFeat1: "No Play Store needed",
    installFeat2: "Installs in 10 seconds",
    installFeat3: "Works like a real app",
    shareApp: "Share Margshri",
    shareTitle: "Share Margshri with friends",
    shareSub: "The more people on your route, the easier it is to find a ride.",
    shareMessage: "🚗 I use Margshri, a free carpool app for bike, car and bus. Share the ride, split the fuel and toll cost. No commission! Try it:",
    shareCopy: "Copy link",
    shareCopied: "Link copied!",
    shareUseCode: "Use my referral code:",
    onbTitle: "Add your mobile number",
    loginTitle: "Log in to Margshri",
    loginBusy: "Logging you in…",
    inappTitle: "Open in Chrome to log in",
    appLoginTitle: "Log in with your email",
    appLoginText: "Google's login box can't open inside the app on this phone. Enter your email — we'll send a login link. Tap it and you're logged in, right here in the app.",
    appLoginBtn: "Or open Margshri in Chrome",
    appLoginOr: "or",
    installHelpTitle: "Add Margshri to your home screen",
    installHelpNote: "Installing is optional. You can log in and use Margshri right here too.",
    installHelpLogin: "Log in now",
    installHelpInapp: "You opened this link inside another app. Open margshri.in in Chrome first, then add it to your home screen.",
    inappText: "Google login doesn't work inside WhatsApp, Instagram or Facebook's built-in browser. Open Margshri in Chrome — it takes one tap.",
    inappTextIos: "Google login doesn't work inside this app's built-in browser. Tap ⋯ or the share icon and choose \"Open in Safari\".",
    inappOpenChrome: "Open in Chrome",
    inappCopy: "Copy link",
    inappCopied: "Link copied — paste it in Chrome",
    errNetwork: "No internet connection. Check your network and try again.",
    errTooMany: "Too many attempts. Please wait a minute and try again.",
    errGeneric: "Login didn't complete. Please try again.",
    errAccountExists: "This email is already linked to a Google login. Use \"Continue with Google\".",
    loginSub: "Choose how you want to continue.",
    loginOr: "or with email",
    loginEmailPlaceholder: "your@email.com",
    loginSendLink: "Send login link",
    loginSending: "Sending…",
    loginSentTitle: "Check your email",
    loginSentText: "We sent a login link to {email}. Open it on this phone and tap the link. Check Spam if you don't see it.",
    loginEmailInvalid: "Enter a valid email address.",
    loginEmailFailed: "Couldn't send the link. Try again, or continue with Google.",
    loginConfirmTitle: "Confirm your email",
    loginConfirmText: "You opened the login link on a different device or browser. Enter the same email to finish logging in.",
    loginConfirmBtn: "Finish login",
    loginLinkExpired: "This login link has expired or was already used. Send a new one.",
    loginUseDifferent: "Use a different email",
    onbNameLabel: "Your name",
    onbNamePlaceholder: "e.g. Ramesh Kumar",
    onbNameError: "Enter your name (at least 2 letters).",
    onbAgree: "By continuing, you agree to the safety rules: Margshri does not verify IDs, so check ID when you meet.",
    onbHaveCode: "Have a referral code?",
    loginEmailInstead: "No Google account? Log in with email",
    onbAgreeRead: "Read safety rules",
    onbAgreeError: "Please tick the safety box to continue.",
    onbSub: "Add your mobile number. It is shown to the other person only after a ride request is accepted, so you can coordinate the pickup.",
    onbPhoneLabel: "Mobile number",
    onbPhoneError: "Enter a valid 10-digit Indian mobile number.",
    onbRefLabel: "Referral code (optional)",
    onbRefPlaceholder: "e.g. MS7K2QPX",
    onbRefInvalid: "This referral code doesn't exist. Check it, or leave it blank.",
    onbRefSelf: "You can't use your own referral code.",
    onbContinue: "Continue",
    onbLogout: "Log out",
    refMenu: "Invite friends",
    refPosterTitle: "One share can make someone's daily commute easier",
    refPosterSub: "On your route, someone travels alone every day and someone pays for a costly cab. When you tell them about Margshri, an empty seat helps a real person, and your route gets more rides too.",
    refYourCode: "Your referral code",
    refCopyCode: "Copy",
    refCopied: "Copied!",
    refJoined: "people joined because of you",
    refNext: "Help {n} more people join and you become {badge}",
    refMaxed: "You are a Margshri Star. Thank you for building this community!",
    refBadges: "Badges",
    badgeSaathi: "Margshri Saathi",
    badgeChampion: "Margshri Champion",
    badgeStar: "Margshri Star",
    refLeaderboard: "Most helpful Saathis this month",
    refLeaderEmpty: "No one yet. Be the first!",
    refShareBtn: "Share my card",
    refLater: "Later",
    refThanks: "Thank you for being a Saathi",
    refThanksName: "Thank you, {name}",
    refCardAlt: "Your Margshri invite card",
    refCardNote: "This card goes out with your name. It looks great on WhatsApp Status.",
    refShareCard: "Share my card (WhatsApp / Status)",
    refShareLinkOnly: "Share link only",
    refImpactFirst: "Your first share could help someone on your route travel cheaper and not alone.",
    refImpactThanks: "Each of them now has a cheaper, shared option for their route. Thank you!",
    refTierPeople: "{n}+ people",
    refYou: "you",
    refHelpedN: "{n} joined",
    refSmallThanks: "A small thank-you from Margshri:",
    refCardShareText: "I'm on Margshri, a free carpool app for Noida, Greater Noida West and Ghaziabad. If you travel the same way, join here:",
    baNewRequest: "New seat request!",
    baNewBooking: "New booking on your ride!",
    baConfirmed: "Your seat is confirmed!",
    baDeclined: "The driver could not take this booking",
    baSeats: "seat(s)",
    baDriverHint: "Please accept or decline quickly. The rider is waiting, and a fast reply gets you more bookings.",
    baDriverInstantHint: "This seat is already booked (instant booking). Please be on time at the pickup point.",
    baRiderOkHint: "Call the driver once to confirm the exact pickup point and time.",
    baRiderNoHint: "Don't worry, check other rides on your route or post a ride request.",
    baOpenAccept: "Open & accept",
    baSeeBooking: "See booking",
    baCallDriver: "Call driver",
    baMyBookings: "My bookings",
    baFindOther: "Find another ride",
    baClose: "Close",
    notifIsOn: "Booking alerts are on for this phone.",
    notifTestBtn: "Send test alert",
    notifTestSent: "Test alert sent. You should see it in a few seconds ✅",
    notifTestFail: "The test alert could not reach this phone. Turn notifications off and on again, then retry.",
    notifOffTitle: "Booking alerts are off on this phone",
    notifHelpBlocked: "You will not hear about seat requests or confirmations.\nTo turn on: tap the lock icon (or ⋮) next to margshri.in → Site settings → Notifications → Allow.\nApp on home screen: long-press the Margshri icon → App info → Notifications → On.\nAlso keep Chrome's battery use 'Unrestricted' so alerts come on time.",
    notifHelpInapp: "Alerts don't work inside the Facebook / Instagram browser. Open Margshri in Chrome to get booking alerts.",
    notifHelpIos: "On iPhone, alerts work only from the home-screen app. Tap Share → 'Add to Home Screen', open Margshri from there and turn on alerts.",
    notifOpenChrome: "Open in Chrome",
    notifRecheck: "I've allowed it, check again",
    notifAskDriverTitle: "Get an alert when a rider books?",
    notifAskDriverBody: "Your ride is posted. Turn on alerts so you hear immediately when someone requests a seat. Riders book the driver who answers first.",
    notifAskRiderTitle: "Get an alert when the driver confirms?",
    notifAskRiderBody: "Your request is sent. Turn on alerts so you know the moment your seat is confirmed.",
    notifAskYes: "Yes, turn on alerts",
    baWaiting: "{n} rider(s) are waiting for your answer",
    nudgeDriverHint: "The driver hasn't answered yet. They may have missed the alert. Send them one more reminder.",
    nudgeDriverBtn: "Send the driver a reminder",
    nudgeDriverDone: "Reminder sent. You can send another in 30 minutes.",
    nudgeDriverSent: "Reminder sent to the driver ✅",
    nudgeDriverNoAlert: "The reminder could not reach the driver's phone right now. Please wait a little or look at other rides on your route.",
    errOwnRide: "This is your own ride. You can't book a seat on it. To test, use another account.",
    errAlreadyRequested: "You have already requested a seat on this ride. Check 'My bookings'.",
    nearbyHeading: "Nearby rides",
    nearbyOnlyNote: "No ride on your exact route yet.",
    nearbyNote: "Pickup or drop is in the same area as yours, not the exact address. Check the route and ask the driver before booking.",
    nearbyBadge: "Nearby area",
    refProgramSection: "Referral program",
    refPrizeHint: "Optional. If you write a prize here (e.g. \"Top 3 every month get a Margshri T-shirt\"), it is shown on the referral poster. Leave blank for no prize.",
    refPrizePlaceholder: "e.g. Top 3 every month get a Margshri T-shirt",
    refAdminBoard: "Referral leaderboard",
    refThisMonth: "This month",
    refTotal: "Total",
    adminPanel: "Admin Panel",
    addPhone: "+ Add phone",
    usersTotal: "Total users",
    usersAlertsOn: "Alerts on (users)",
    usersAlertsOnSub: "{b} blocked / can't · {n} not asked yet",
    notifLabel_on: "alerts on",
    notifLabel_off: "alerts not on",
    notifLabel_blocked: "blocked",
    notifLabel_inapp: "FB browser",
    notifLabel_ios_browser: "iPhone browser",
    notifLabel_unsupported: "not supported",
    notifLabel_checking: "",
    usersWithPhone: "with mobile",
    noPhoneYet: "No mobile yet",
    referredByLabel: "Joined via",
    editPhone: "Change mobile number",
    local: "Local",
    longDistance: "Long Distance",
    findRide: "Find a ride",
    from: "From",
    to: "To",
    noVehiclesFound: "No vehicle is open on this route right now.",
    guideRideTitle: "How to find a ride on Margshri",
    guideRideSteps: ["Type where you are starting from and where you want to go, and pick bike, car or bus.", "Pick a ride that suits your time and price. You can offer your own price too.", "Send a request. Once the owner accepts, you can chat and see their phone number.", "Meet at the pickup point, check each other's ID, and share the fuel and toll cost directly."],
    guideRideNoRide: "No ride on your route yet? Post your route with \"Post my request\" and vehicle owners going your way can offer you a seat.",
    guideDriveTitle: "How to share your vehicle on Margshri",
    guideDriveSteps: ["Enter your route, date, time and how many seats are free. Add stops on the way if you like.", "Set a fair cost per seat to share fuel and toll. Margshri takes no commission.", "Riders going your way send requests. Chat first, then accept, or turn on Instant Booking.", "After the ride, mark it done and rate each other."],
    guideDriveRiders: "You can also see riders who have posted their route below, and offer them a seat.",
    faqTitle: "Common questions",
    faq: [["Is Margshri free?", "Yes. Posting and booking rides is free, and Margshri takes no commission."], ["How do we pay?", "Riders and owners agree the cost-share in advance and settle it directly, in cash or UPI. Margshri does not handle payments."], ["Is it local or long-distance?", "Both: daily office trips in the city, and long trips between cities, for example going home for festivals."], ["Is it safe?", "Phone numbers are shown only after a request is accepted. Chat before you meet, check ID when you meet, and use ratings and the report button. Margshri does not verify IDs itself."]],
    postOwnRequestPrompt: "Post your own request — you'll be notified when an owner matches you.",
    dateTimePlaceholder: "Date & time",
    seatsWanted: "Seats needed",
    postMyRequest: "Post my request",
    seatsOpen: "seat(s) open",
    sendRequest: "Send Request",
    myRequests: "My requests",
    myPostedRequests: "My posted requests (open search)",
    cancel: "Cancel",
    rateOwner: "Rate Owner",
    postYourVehicle: "Post your vehicle",
    dateTimeExample: "Date & time e.g. Today, 5 PM",
    seats: "Seats",
    pricePerSeat: "Price per seat (₹)",
    perSeatSuffix: "₹/seat",
    lblDate: "Date",
    lblTime: "Time",
    lblVehicleName: "Vehicle name",
    lblVehicleNumber: "Vehicle number",
    lblDuration: "Approx. duration",
    optional: "optional",
    requiredNote: "Fields marked * are required.",
    errFrom: "Enter the starting point",
    errTo: "Enter the destination",
    errSameRoute: "From and To can't be the same",
    errDate: "Choose the date",
    errTime: "Choose the time",
    errPast: "This date and time has already passed",
    errSeats: "Enter seats (1 to {max})",
    errPrice: "Enter the price per seat (₹1 to ₹10,000)",
    errFixForm: "Please fill the fields marked in red.",
    tabDriverFound: "Driver found",
    tabSearching: "Searching",
    tabExpired: "Expired",
    emptyDriverFound: "No driver has accepted yet. Accepted requests will appear here.",
    emptySearching: "No open requests right now.",
    emptyPastPosts: "No past rides yet.",
    emptyExpired: "No expired requests.",
    stDriverFound: "Driver found",
    stSearching: "Searching for a driver",
    stExpiredNoDriver: "Expired: no driver found",
    notYet: "not yet",
    tabOpenSeats: "Open",
    popularRoutes: "Popular carpool routes",
    shareRide: "Share",
    notifTitle: "Turn on notifications",
    notifBody: "Get an alert when someone requests a seat, accepts your request or sends a message.",
    notifOn: "Turn on",
    notifLater: "Later",
    notifBlocked: "Notifications are blocked. Allow them from the browser settings (lock icon → Notifications).",
    notifDone: "Notifications are on ✅",
    sharedWithYou: "Shared with you",
    sharedRideGone: "This shared ride is full or has already left. Here are other rides.",
    shareRideSeats: "{n} seat(s) free",
    shareRideCta: "Book a seat",
    shareRideFooter: "Margshri: Share the ride, split the cost",
    errStatusSave: "Couldn't update the status. Please try again.",
    errRequestSave: "Couldn't send your request. Please try again.",
    errVehicleSave: "Couldn't post your vehicle. Please try again.",
    errVehicleRemove: "Couldn't remove the vehicle. Please try again.",
    errSettingsSave: "Couldn't save the settings. Please try again.",
    errGenericSave: "Couldn't save. Please try again.",
    errRiderPostsLoad: "Couldn't load ride requests. Please check your connection.",
    errReviewsLoad: "Couldn't load reviews. Please check your connection.",
    errReviewSave: "Couldn't submit your review. Please try again.",
    errRequestsLoad: "Couldn't load bookings. Please check your connection.",
    errRequestCancel: "Couldn't cancel the request. Please try again.",
    errPhoneSave: "Couldn't save your phone number. Please try again.",
    errMessagesLoad: "Couldn't load messages. Please check your connection.",
    errMessageSend: "Couldn't send the message. Please try again.",
    errConnect: "Couldn't connect to Margshri. Please check your internet connection and try again.",
    errFeedbackSave: "Couldn't submit your feedback. Please try again.",
    errComplaintSave: "Couldn't submit your complaint. Please try again.",
    errComplaintDelete: "Couldn't delete the complaint. Please try again.",
    errCancel: "Couldn't cancel the booking. Please try again.",
    errBookingDelete: "Couldn't delete the booking. Please try again.",
    errBlock: "Couldn't block this user. Please try again.",
    errSeatsLeft: "Only {n} seat(s) left.",
    errSeatsTooMany: "Only {n} seat(s) left, but this request asks for {m}. Decline it or ask the rider to reduce the seats.",
    budgetPerSeat: "Budget per seat",
    budgetHint: "Optional. Helps owners decide; the owner sends the final price.",
    riderBudget: "Budget",
    offerTitle: "Offer this ride",
    offerPriceLabel: "Your price per seat",
    offerPriceHint: "Cost-sharing only: fuel and toll split, no profit. The rider sees this price before you meet.",
    sendOffer: "Send offer",
    yourOffer: "Your offer",
    ownerPrice: "Owner's price",
    errOfferPrice: "Enter a price per seat (₹1 to ₹10,000)",
    filterPickup: "Pickup area",
    filterDrop: "Drop area",
    dayAll: "All dates",
    dayToday: "Today",
    dayTomorrow: "Tomorrow",
    dayWeek: "Next 7 days",
    dayPick: "Pick date",
    dayShowAll: "See all dates",
    ridersCount: "{n} riders",
    noRidersMatch: "No riders match these filters.",
    clearFilters: "Clear filters",
    perSeatShort: "/seat",
    officeCarpool: "Noida office carpool",
    tabFull: "Full",
    emptyOpenSeats: "No upcoming rides with free seats.",
    emptyFull: "No fully booked rides.",
    emptyPastVehicles: "No past rides yet.",
    stSeatsLeft: "{n} of {t} seats left",
    stFull: "Full: all seats booked",
    stRideOver: "Ride time passed",
    bookedCount: "{n} booked",
    newRequestsCount: "{n} new request(s)",
    yourOffer: "Your offer:",
    expired: "Expired",
    riderOffered: "Rider offered",
    listedWas: "listed",
    durationPlaceholder: "Estimated duration e.g. 3 hours",
    vehicleNamePlaceholder: "Vehicle name/model e.g. Swift Dzire",
    vehicleNumberPlaceholder: "Vehicle number e.g. UP16 AB 1234",
    bookingTypeHeading: "Booking type",
    approvalRequired: "Approval Required",
    instantBooking: "Instant Booking",
    instantBookingHint: "Requests are booked immediately, without your approval, if seats are available.",
    approvalRequiredHint: "You'll need to accept each request yourself.",
    instantBookingBadge: "⚡ Instant Booking",
    settingsTab: "Settings",
    announcementSection: "Announcement Banner",
    announcementActiveLabel: "Show announcement on homepage",
    announcementPlaceholder: "e.g. 🎉 New: Instant Booking is now live!",
    adsenseSection: "Google AdSense",
    adsenseHint: "Once your AdSense application is approved, paste your Client ID and Slot ID here — ads will start showing automatically, no code changes needed.",
    adsenseClientPlaceholder: "Client ID e.g. ca-pub-1234567890123456",
    adsenseSlotPlaceholder: "Slot ID e.g. 1234567890",
    saveSettingsBtn: "Save Settings",
    settingsSavedMsg: "✅ Saved!",
    durationHint: "How long will this ride take? Helps riders know when they'll arrive.",
    estimatedArrival: "Estimated arrival",
    totalEarnings: "Total Earnings",
    fromCompletedRides: "from completed rides",
    postingFor: "Posting for:",
    modeChangeNote: "mode (change from top toggle)",
    routeType: "Route type",
    direct: "Direct (no stops)",
    multiStop: "Multi-stop route",
    addStop: "+ Add Stop",
    postVehicle: "Post Vehicle",
    repeatLabel: "Repeat this ride (daily office trip)",
    repeatHint: "Post the same ride on the days you choose, in one go.",
    repeatWeeks1: "1 week",
    repeatWeeks2: "2 weeks",
    repeatPreview: "{n} rides will be posted",
    repeatPosted: "{n} rides posted. You can change or cancel each one separately in My posted vehicles.",
    errRepeatDays: "Choose at least one day, starting from the date above.",
    alertTitle: "Get notified when a ride is posted on this route",
    alertBtn: "🔔 Notify me",
    alertSet: "✅ Alert is on for this route. You'll get a phone notification when a ride is posted.",
    alertSaved: "Route alert saved. You'll get a notification when a ride is posted on this route.",
    alertNeedFromTo: "Enter both From and To above to set an alert.",
    alertMax: "You can keep up to 5 route alerts. Remove one to add another.",
    alertNeedsNotif: "Please allow notifications to get route alerts. On iPhone, first add Margshri to your Home Screen.",
    myAlerts: "My route alerts",
    alertRemoved: "Route alert removed.",
    alertExpiry: "Alerts stay on for 30 days.",
    ridersLookingForRide: "Riders looking for a ride",
    noRidersSearching: "No rider is searching right now.",
    offerRide: "Offer Ride",
    incomingRequests: "Incoming requests",
    noRequestsYet: "No requests yet.",
    rideDone: "Ride Done",
    noShow: "No-show",
    rateRider: "Rate Rider",
    myPostedVehicles: "My posted vehicles",
    remove: "Remove",
    seatsLeft: "seats left",
    save: "Save",
    submit: "Submit",
    close: "Close",
    understood: "Understood, let's go",
    idCheckReminder: "🪪 When you meet, show each other your original ID (Aadhaar/License) and verify yourselves — it keeps things safe.",
    costSharingNotice: "⚖️ This is cost-sharing only — the driver does not earn any profit from this ride.",
    womenOnly: "Women-only",
    nonSmoker: "Non-smoker",
    ac: "AC",
    luggage: "Luggage space",
    callOwner: "Call owner",
    callRider: "Call rider",
    typeMessage: "Type a message...",
    noMessagesYet: "No messages yet. Start the conversation!",
    rateSomeone: "Rate",
    feedbackHelps: "Your feedback helps others make a better decision.",
    writeSomething: "Want to write something? (optional)",
    submitRating: "Submit Rating",
    addYourPhone: "Add your mobile number",
    phoneVisibilityNote: "This will only be shown once your booking is confirmed (accepted) — so both of you can talk directly.",
    phonePlaceholder: "e.g. 98765 43210",
    reportComplaintAbout: "Report / Complaint about",
    reportHelpText: "Tell us what went wrong. The admin will look into it and take action if needed.",
    writeYourComplaint: "Write your complaint...",
    submitComplaint: "Submit Complaint",
    installOnIphoneTitle: "To install on iPhone",
    installStep1: "Tap the Share icon (the box with an arrow) at the bottom",
    installStep2: "Scroll and tap \"Add to Home Screen\"",
    installStep3: "Tap \"Add\" in the top-right — the Margshri icon will appear on your Home Screen",
    gotIt: "Got it",
    reviewsFor: "reviews",
    noReviewsYet: "No reviews yet.",
    goBack: "← Back",
    overview: "Overview",
    vehiclesTab: "Vehicles",
    bookingsTab: "Bookings",
    complaintsTab: "Complaints",
    blockedTab: "Blocked",
    totalVehicles: "Total vehicles",
    totalBookings: "Total bookings (all requests)",
    ridesCompleted: "Rides completed",
    ridesCompletedSub: "{n} seats · marked done by driver",
    ridesDoneUnmarked: "Ride time passed, not marked",
    ridesDoneUnmarkedSub: "Accepted, probably done. Ask driver to tap Done",
    ridesUpcomingConfirmed: "Confirmed, upcoming",
    ridesCancelledDeclined: "Declined / cancelled / no-show",
    openRiderRequests: "Open rider requests",
    missedRiderRequests: "Missed rider requests (30 days)",
    openComplaints: "Open complaints",
    blockedUsers: "Blocked users",
    totalReviews: "Total reviews",
    noVehiclesAdmin: "No vehicles yet.",
    noBookingsAdmin: "No bookings yet.",
    noComplaintsAdmin: "No complaints yet.",
    noBlockedUsers: "No one is blocked.",
    clearAllVehicles: "🗑 Clear All Vehicles",
    clearAllBookings: "🗑 Clear All Bookings",
    clearAllComplaints: "🗑 Clear All Complaints",
    delete: "Delete",
    markResolved: "Mark Resolved",
    reporterLabel: "Reporter",
    aboutLabel: "About",
    noContactGiven: "No contact given",
    phoneNotFound: "Phone number not found",
    resolutionPlaceholder: "Write a resolution note (what was done, optional)...",
    goBlockUser: "Go block them →",
    resolutionLabel: "Resolution",
    blockNewUser: "Block a new user",
    blockEmailPlaceholder: "user@email.com",
    blockReasonPlaceholder: "Reason (optional)",
    blockUserBtn: "Block user",
    unblock: "Unblock",
    youAreBlocked: "Your account has been blocked",
    reasonLabel: "Reason:",
    reasonNotGiven: "Not given",
    loading: "Loading...",
    activeTab: "Active",
    tabUpcoming: "Upcoming",
    tabWaiting: "Waiting",
    tabPast: "Past",
    tabCancelled: "Cancelled",
    emptyUpcoming: "No upcoming rides. Confirmed bookings will appear here.",
    emptyWaiting: "No requests waiting for a reply.",
    emptyPast: "No past rides yet.",
    emptyCancelled: "Nothing cancelled or declined.",
    stConfirmed: "Confirmed",
    stWaitingOwner: "Waiting for owner",
    stNewRequest: "New request",
    stRidePassed: "Ride time passed",
    stMarkDone: "Ride time passed: mark it done",
    stCompleted: "Completed",
    stNoShow: "No-show",
    stCancelled: "Cancelled",
    stDeclinedByOwner: "Declined by owner",
    stDeclined: "Declined",
    stExpired: "Expired: no reply",
    today: "Today",
    tomorrow: "Tomorrow",
    yesterday: "Yesterday",
    dateNotSet: "Date not set",
    withOwner: "Owner",
    withRider: "Rider",
    seatOne: "seat",
    seatMany: "seats",
    perSeat: "per seat",
    btnAccept: "Accept",
    btnDecline: "Decline",
    historyTab: "History",
    noHistoryYet: "No history yet.",
    noActiveYet: "Nothing active right now.",
    sortBy: "Sort by:",
    sortTime: "Time",
    sortPriceLow: "Price: Low to High",
    sortRating: "Rating",
    filter: "Filter",
    clearAll: "Clear all",
    sortByHeading: "Sort by",
    earliestDeparture: "Earliest departure",
    lowestPrice: "Lowest price",
    departureTime: "Departure time",
    morning: "Morning (5 AM – 12 PM)",
    afternoon: "Afternoon (12 PM – 5 PM)",
    evening: "Evening (5 PM – 9 PM)",
    night: "Night (9 PM – 5 AM)",
    amenities: "Amenities",
    showResults: "Show results",
    resultsCount: "results",
    heroHeadline: "Share the ride. Split the cost.",
    feature1Title: "Local & Long Distance",
    feature1Desc: "Whether it's across town or across cities, find or offer a ride either way.",
    feature2Title: "Cost-Sharing, Not For Profit",
    feature2Desc: "Only fuel and toll costs are shared — this isn't a commercial taxi service.",
    feature3Title: "Bike to Bus — Every Vehicle",
    feature3Desc: "Two-wheeler, car, or bus — whatever you're driving, share your route.",
    howItWorksHeading: "How Margshri works",
    stepPost: "Post",
    stepPostDesc: "Owners post their vehicle, riders post their route.",
    stepMatch: "Match",
    stepMatchDesc: "Get matched with someone going the same way.",
    stepChat: "Chat",
    stepChatDesc: "Talk directly and settle the details.",
    stepVerify: "Verify",
    stepVerifyDesc: "Show your ID to each other when you meet.",
    stepRide: "Ride & Review",
    stepRideDesc: "Share the journey, then rate each other.",
    appFeedback: "App Feedback",
    appFeedbackDesc: "Have a suggestion or found something confusing? Tell us — this goes straight to the admin, not about any specific person.",
    writeYourFeedback: "Write your feedback or suggestion...",
    submitFeedback: "Submit Feedback",
    feedbackTab: "Feedback",
    noFeedbackAdmin: "No feedback yet.",
    usersTab: "Users",
    leadsTab: "Leads",
    leadSt_called: "Called",
    leadSmsBtn: "SMS",
    leadSmsToday: "SMS today: {n}/{max}",
    leadCallsToday: "Calls today: {n}",
    leadSmsLimit: "You have sent {n} SMS today. Stop for today so your SIM isn't flagged. Call instead, or continue tomorrow.",
    leadCallResult: "Call result:",
    leadOut_noanswer: "📵 No answer",
    leadOut_talked: "✅ Talked",
    leadOut_later: "⏰ Call later",
    leadOut_refused: "🚫 Not interested",
    leadOut_wrong: "❌ Wrong number",
    errFareLocal: "Margshri is for sharing petrol cost. For a city ride keep it at ₹{max} per seat or less.",
    errFareOut: "Keep the fare at ₹{max} per seat or less. Margshri is for sharing travel cost, not for profit.",
    leadCallFirst: "Call first",
    leadWaToday: "WhatsApp sent today: {n}/{max}.",
    leadWaTip: "Call first and send WhatsApp only to people who agree. Sending too many in a day gets your number blocked.",
    leadWaLimit: "You have messaged {n} new people today. Stop for today so WhatsApp doesn't block your number. Call instead, or continue tomorrow.",
    rsTitle: "Route summary",
    rsHint: "Rides in the next 7 days, open rider requests, missed requests (time passed, no driver) and bookings of the last 30 days, grouped by area. No names or numbers, safe to screenshot.",
    rsEmpty: "No upcoming rides or open requests yet.",
    rsRoute: "Route",
    rsDrivers: "Drivers",
    rsRides: "Rides (seats)",
    rsFare: "Avg fare/seat",
    rsRiders: "Open requests",
    rsMissed: "Missed 30d",
    rsBookings: "Bookings 30d",
    rsDone: "Completed 30d",
    rsAction: "What to do",
    rsMatch: "Match them: call",
    rsNeedRiders: "Needs riders: rider ad",
    rsNeedDrivers: "Needs drivers",
    leadNewShort: "new",
    leadTotal: "Total leads",
    leadSt_new: "New",
    leadSt_messaged: "Messaged",
    leadSt_converted: "Joined app",
    leadSt_lost: "Not interested",
    leadTodo: "To do",
    leadAll: "All",
    leadSyncBtn: "Sync from Meta",
    leadCheckBtn: "Check connection",
    leadConnectBtn: "Connect Page",
    leadLastSync: "Last sync",
    leadSyncDone: "Sync done: {forms} form(s), {found} lead(s) found, {added} new.",
    leadConnected: "✅ Page is connected. New leads will arrive automatically.",
    leadNotConnected: "❌ Page is not connected yet. Tap Connect Page.",
    leadDueBanner: "{n} lead(s) need a follow-up today.",
    leadNone: "No leads yet. Tap Sync from Meta once setup is done.",
    leadNoneHere: "Nothing in this list.",
    leadRider: "Needs ride",
    leadDriver: "Has vehicle",
    leadJoined: "On the app",
    leadWaFirst: "WhatsApp: first message",
    leadWaReminder: "WhatsApp: reminder",
    leadNotePh: "Note (e.g. called, will post on Monday)",
    leadNoPhone: "This lead has no valid phone number.",
    leadSaveFailed: "Could not save. Please try again.",
    leadPrivacyNote: "These numbers are only for the Margshri team to contact the person, as promised in the form. Do not share them or post screenshots.",
    home: "Home",
    totalUsers: "Total Users",
    noUsersAdmin: "No users yet.",
    joinedLabel: "Joined:",
    lastLoginLabel: "Last seen:",
    fullRoute: "(full route)",
    yourFare: "Your fare",
    isReady: "is ready!",
    stopsInstructions: "Add stops between {from} and {to}, in order, with your fare.",
    routeTraffic: "Route & traffic",
    trafficReminderTitle: "Leaving soon",
    trafficReminderText: "Check traffic before you leave. Google Maps shows jams on the way and suggests faster routes.",
    quickUpdateLabel: "Quick update to rider",
    qOnWay: "🚗 I've started, on my way.",
    qLate15: "🚦 Traffic jam on the route, about 15 min late.",
    qLate30: "🚦 Heavy traffic, about 30 min late.",
    qRouteChanged: "🔀 Taking another route to avoid traffic.",
    qReached: "📍 I've reached the pickup point.",
    aapkaKahanUtrenge: "Where will you get off? (pick your stop)",
    safetyTitle: "Safety & Disclaimer",
    safetyIntro: "Margshri only connects people with each other — we do not do ID verification (KYC), background checks, or any safety check ourselves.",
    safetyPoint1: "Name, photo, and phone number are all self-declared — we have not verified them.",
    safetyPoint2: "Payment happens outside the app (cash/UPI directly) — Margshri does not handle any payment.",
    safetyPoint3: "Confirm the other person's identity yourself before the ride — when you meet, show each other your original ID proof (Aadhaar, License, etc.) and verify yourselves, and prefer meeting in a public/safe place.",
    safetyPoint4: "If any inappropriate behaviour, harassment, or safety issue occurs, report it immediately using the 🚩 flag icon inside chat.",
    safetyPoint5: "Margshri (and its admin) are not responsible for any dispute, loss, or incident — use this app at your own risk.",
    safetyAgeNote: "If you are under 18, please do not use this app without a parent/guardian.",
  },
  hi: {
    tagline: "एक रास्ता, सब साथ। बाइक से बस तक — अपना रूट शेयर करो।",
    continueGoogle: "Google से जारी रखें",
    signOut: "साइन आउट",
    login: "लॉगिन",
    imRider: "मैं यात्री हूँ",
    imOwner: "मैं वाहन मालिक हूँ",
    loginNote: "सब कुछ देखने के लिए लॉगिन ज़रूरी नहीं। बुकिंग या पोस्ट करते समय Google से लॉगिन करने को कहा जाएगा।",
    safetyLink: "सुरक्षा व अस्वीकरण पढ़ें",
    installApp: "📲 ऐप इंस्टॉल करें (होम स्क्रीन पर)",
    installGuideTitle: "सिर्फ़ 10 सेकंड में Margshri ऐप इंस्टॉल करें",
    installGuideSub: "प्ले स्टोर की ज़रूरत नहीं। सीधे वेबसाइट से इंस्टॉल करें, असली ऐप जैसा चलता है।",
    tabAndroid: "Android",
    tabIphone: "iPhone",
    tabLaptop: "लैपटॉप / PC",
    andStep1: "Chrome में margshri.in खोलें",
    andStep2: "ऊपर दाईं ओर 3 बिंदु वाले मेन्यू (⋮) पर टैप करें",
    andStep3: "\"होम स्क्रीन पर जोड़ें\" या \"ऐप इंस्टॉल करें\" पर टैप करें, फिर \"इंस्टॉल\"",
    iosStep1: "Safari में margshri.in खोलें",
    iosStep2: "नीचे शेयर बटन (तीर वाला चौकोर) पर टैप करें",
    iosStep3: "नीचे स्क्रॉल करके \"Add to Home Screen\" पर टैप करें, फिर \"Add\"",
    pcStep1: "Chrome या Edge में margshri.in खोलें",
    pcStep2: "एड्रेस बार के दाईं ओर इंस्टॉल आइकन (⊕) पर क्लिक करें",
    pcStep3: "\"Install\" पर क्लिक करें। Margshri अपनी अलग विंडो में खुलेगा और डेस्कटॉप पर आइकन बन जाएगा",
    installNow: "अभी इंस्टॉल करें",
    installDone: "होम स्क्रीन पर Margshri का आइकन आ जाएगा। उस पर टैप करके ऐप खोलें।",
    installFeat1: "प्ले स्टोर की ज़रूरत नहीं",
    installFeat2: "10 सेकंड में इंस्टॉल",
    installFeat3: "असली ऐप जैसा",
    shareApp: "Margshri शेयर करें",
    shareTitle: "दोस्तों के साथ Margshri शेयर करें",
    shareSub: "आपके रास्ते पर जितने ज़्यादा लोग, उतनी आसानी से सवारी मिलेगी।",
    shareMessage: "🚗 मैं Margshri इस्तेमाल करता हूँ, बाइक, कार और बस के लिए मुफ़्त कारपूल ऐप। रास्ता शेयर करो, पेट्रोल-टोल का खर्च बाँटो। कोई कमीशन नहीं! आप भी देखें:",
    shareCopy: "लिंक कॉपी करें",
    shareCopied: "लिंक कॉपी हो गया!",
    shareUseCode: "मेरा रेफ़रल कोड डालें:",
    onbTitle: "अपना मोबाइल नंबर जोड़ें",
    loginTitle: "Margshri में लॉगिन करें",
    loginBusy: "लॉगिन हो रहा है…",
    inappTitle: "लॉगिन के लिए Chrome में खोलें",
    appLoginTitle: "अपने ईमेल से लॉगिन करें",
    appLoginText: "इस फ़ोन पर ऐप के अंदर Google का लॉगिन बॉक्स नहीं खुल पा रहा। अपना ईमेल डालें — हम लॉगिन लिंक भेजेंगे। उस पर टैप करते ही आप यहीं ऐप में लॉगिन हो जाएँगे।",
    appLoginBtn: "या Margshri को Chrome में खोलें",
    appLoginOr: "या",
    installHelpTitle: "Margshri को होम स्क्रीन पर जोड़ें",
    installHelpNote: "इंस्टॉल करना ज़रूरी नहीं है। आप यहीं लॉगिन करके भी Margshri इस्तेमाल कर सकते हैं।",
    installHelpLogin: "अभी लॉगिन करें",
    installHelpInapp: "आपने यह लिंक किसी दूसरे ऐप के अंदर खोला है। पहले margshri.in को Chrome में खोलें, फिर होम स्क्रीन पर जोड़ें।",
    inappText: "WhatsApp, Instagram या Facebook के अंदर वाले ब्राउज़र में Google लॉगिन नहीं चलता। Margshri को Chrome में खोलें — बस एक टैप।",
    inappTextIos: "इस ऐप के अंदर वाले ब्राउज़र में Google लॉगिन नहीं चलता। ⋯ या शेयर आइकन दबाकर \"Open in Safari\" चुनें।",
    inappOpenChrome: "Chrome में खोलें",
    inappCopy: "लिंक कॉपी करें",
    inappCopied: "लिंक कॉपी हो गया — Chrome में पेस्ट करें",
    errNetwork: "इंटरनेट नहीं चल रहा। नेटवर्क देखकर दोबारा कोशिश करें।",
    errTooMany: "बहुत बार कोशिश हुई। एक मिनट रुककर दोबारा करें।",
    errGeneric: "लॉगिन पूरा नहीं हुआ। कृपया दोबारा कोशिश करें।",
    errAccountExists: "यह ईमेल पहले से Google लॉगिन से जुड़ा है। \"Google से जारी रखें\" चुनें।",
    loginSub: "आगे बढ़ने का तरीका चुनें।",
    loginOr: "या ईमेल से",
    loginEmailPlaceholder: "aapka@email.com",
    loginSendLink: "लॉगिन लिंक भेजें",
    loginSending: "भेजा जा रहा है…",
    loginSentTitle: "अपना ईमेल देखें",
    loginSentText: "हमने {email} पर लॉगिन लिंक भेजा है। इसी फ़ोन पर ईमेल खोलकर लिंक पर टैप करें। न दिखे तो Spam में देखें।",
    loginEmailInvalid: "सही ईमेल पता डालें।",
    loginEmailFailed: "लिंक नहीं भेजा जा सका। दोबारा कोशिश करें, या Google से जारी रखें।",
    loginConfirmTitle: "अपना ईमेल पक्का करें",
    loginConfirmText: "आपने लॉगिन लिंक किसी दूसरे फ़ोन या ब्राउज़र में खोला है। लॉगिन पूरा करने के लिए वही ईमेल डालें।",
    loginConfirmBtn: "लॉगिन पूरा करें",
    loginLinkExpired: "यह लॉगिन लिंक पुराना हो गया है या पहले इस्तेमाल हो चुका है। नया लिंक भेजें।",
    loginUseDifferent: "दूसरा ईमेल डालें",
    onbNameLabel: "आपका नाम",
    onbNamePlaceholder: "जैसे रमेश कुमार",
    onbNameError: "अपना नाम डालें (कम से कम 2 अक्षर)।",
    onbAgree: "आगे बढ़कर आप सुरक्षा नियमों से सहमत हैं: Margshri ID की जाँच नहीं करता, इसलिए मिलते समय ID ज़रूर देखें।",
    onbHaveCode: "रेफ़रल कोड है?",
    loginEmailInstead: "Google अकाउंट नहीं है? ईमेल से लॉगिन करें",
    onbAgreeRead: "सुरक्षा नियम पढ़ें",
    onbAgreeError: "आगे बढ़ने के लिए सुरक्षा वाला बॉक्स टिक करें।",
    onbSub: "अपना मोबाइल नंबर जोड़ें। यह सामने वाले को सिर्फ़ राइड रिक्वेस्ट स्वीकार होने के बाद दिखता है, ताकि पिकअप तय हो सके।",
    onbPhoneLabel: "मोबाइल नंबर",
    onbPhoneError: "सही 10 अंकों का भारतीय मोबाइल नंबर डालें।",
    onbRefLabel: "रेफ़रल कोड (ज़रूरी नहीं)",
    onbRefPlaceholder: "जैसे MS7K2QPX",
    onbRefInvalid: "यह रेफ़रल कोड मौजूद नहीं है। जाँच लें, या खाली छोड़ दें।",
    onbRefSelf: "आप अपना ही रेफ़रल कोड नहीं डाल सकते।",
    onbContinue: "आगे बढ़ें",
    onbLogout: "लॉग आउट",
    refMenu: "दोस्तों को बुलाएँ",
    refPosterTitle: "आपके एक शेयर से किसी का रोज़ का सफ़र आसान हो सकता है",
    refPosterSub: "आपके रास्ते पर रोज़ कोई अकेला जाता है, कोई महँगी कैब लेता है। जब आप उन्हें Margshri के बारे में बताते हैं, तो एक खाली सीट किसी असली इंसान के काम आती है, और आपके रास्ते पर राइड भी बढ़ती हैं।",
    refYourCode: "आपका रेफ़रल कोड",
    refCopyCode: "कॉपी",
    refCopied: "कॉपी हो गया!",
    refJoined: "लोग आपकी वजह से जुड़े",
    refNext: "{n} और लोगों को जोड़िए, आप {badge} कहलाएँगे",
    refMaxed: "आप मार्गश्री स्टार हैं। यह समुदाय बनाने के लिए दिल से धन्यवाद!",
    refBadges: "बैज",
    badgeSaathi: "मार्गश्री साथी",
    badgeChampion: "मार्गश्री चैंपियन",
    badgeStar: "मार्गश्री स्टार",
    refLeaderboard: "इस महीने के सबसे मददगार साथी",
    refLeaderEmpty: "अभी कोई नहीं। पहले आप बनिए!",
    refShareBtn: "अपना कार्ड शेयर करें",
    refLater: "बाद में",
    refThanks: "साथी बनने के लिए धन्यवाद",
    refThanksName: "धन्यवाद, {name}",
    refCardAlt: "आपका Margshri निमंत्रण कार्ड",
    refCardNote: "यह कार्ड आपके नाम से जाएगा। WhatsApp स्टेटस पर बहुत अच्छा लगता है।",
    refShareCard: "मेरा कार्ड शेयर करें (WhatsApp / स्टेटस)",
    refShareLinkOnly: "सिर्फ़ लिंक भेजें",
    refImpactFirst: "आपका पहला शेयर आपके रास्ते पर किसी का सफ़र सस्ता और साथ वाला बना सकता है।",
    refImpactThanks: "इन सबके पास अब अपने रास्ते के लिए सस्ता, साथ वाला विकल्प है। धन्यवाद!",
    refTierPeople: "{n}+ लोग",
    refYou: "आप",
    refHelpedN: "{n} जुड़े",
    refSmallThanks: "Margshri की ओर से छोटा सा धन्यवाद:",
    refCardShareText: "मैं Margshri पर हूँ, नोएडा, ग्रेटर नोएडा वेस्ट और गाज़ियाबाद के लिए मुफ़्त कारपूल ऐप। अगर आप भी इसी रास्ते जाते हैं, तो यहाँ जुड़िए:",
    baNewRequest: "नई सीट रिक्वेस्ट आई है!",
    baNewBooking: "आपकी राइड पर नई बुकिंग!",
    baConfirmed: "आपकी सीट पक्की हो गई!",
    baDeclined: "ड्राइवर यह बुकिंग नहीं ले पाए",
    baSeats: "सीट",
    baDriverHint: "जल्दी स्वीकार या मना करें। राइडर इंतज़ार कर रहा है, और जल्दी जवाब देने से आपको ज़्यादा बुकिंग मिलती हैं।",
    baDriverInstantHint: "यह सीट पक्की हो चुकी है (इंस्टेंट बुकिंग)। पिकअप पॉइंट पर समय से पहुँचें।",
    baRiderOkHint: "ड्राइवर को एक बार कॉल करके पिकअप की सही जगह और समय पक्का कर लें।",
    baRiderNoHint: "चिंता न करें, अपने रूट की दूसरी राइड देखें या राइड रिक्वेस्ट डालें।",
    baOpenAccept: "खोलें और स्वीकार करें",
    baSeeBooking: "बुकिंग देखें",
    baCallDriver: "ड्राइवर को कॉल करें",
    baMyBookings: "मेरी बुकिंग",
    baFindOther: "दूसरी राइड देखें",
    baClose: "बंद करें",
    notifIsOn: "इस फ़ोन पर बुकिंग अलर्ट चालू हैं।",
    notifTestBtn: "टेस्ट अलर्ट भेजें",
    notifTestSent: "टेस्ट अलर्ट भेज दिया। कुछ सेकंड में दिखना चाहिए ✅",
    notifTestFail: "टेस्ट अलर्ट इस फ़ोन तक नहीं पहुँचा। नोटिफ़िकेशन बंद करके फिर चालू करें और दोबारा कोशिश करें।",
    notifOffTitle: "इस फ़ोन पर बुकिंग अलर्ट बंद हैं",
    notifHelpBlocked: "सीट रिक्वेस्ट या पक्की बुकिंग की ख़बर नहीं मिलेगी।\nचालू करने के लिए: margshri.in के पास ताले (🔒) या ⋮ पर दबाएँ → Site settings → Notifications → Allow.\nहोम स्क्रीन ऐप हो तो: Margshri आइकन को दबाकर रखें → App info → Notifications → On.\nChrome की बैटरी सेटिंग 'Unrestricted' रखें, ताकि अलर्ट समय पर आएँ।",
    notifHelpInapp: "Facebook / Instagram के अंदर वाले ब्राउज़र में अलर्ट नहीं आते। बुकिंग अलर्ट के लिए Margshri को Chrome में खोलें।",
    notifHelpIos: "iPhone पर अलर्ट सिर्फ़ होम स्क्रीन ऐप से आते हैं। Share → 'Add to Home Screen' दबाएँ, वहीं से Margshri खोलें और अलर्ट चालू करें।",
    notifOpenChrome: "Chrome में खोलें",
    notifRecheck: "चालू कर दिया, फिर से जाँचें",
    notifAskDriverTitle: "राइडर बुक करे तो अलर्ट चाहिए?",
    notifAskDriverBody: "आपकी राइड पोस्ट हो गई। अलर्ट चालू करें, ताकि कोई सीट माँगे तो तुरंत पता चले। राइडर उसी ड्राइवर से जाते हैं जो पहले जवाब देता है।",
    notifAskRiderTitle: "ड्राइवर पक्का करे तो अलर्ट चाहिए?",
    notifAskRiderBody: "आपकी रिक्वेस्ट चली गई। अलर्ट चालू करें, ताकि सीट पक्की होते ही आपको पता चले।",
    notifAskYes: "हाँ, अलर्ट चालू करें",
    baWaiting: "{n} राइडर आपके जवाब का इंतज़ार कर रहे हैं",
    nudgeDriverHint: "ड्राइवर ने अभी जवाब नहीं दिया। शायद अलर्ट छूट गया हो। उन्हें एक बार और याद दिलाएँ।",
    nudgeDriverBtn: "ड्राइवर को याद दिलाएँ",
    nudgeDriverDone: "याद दिला दिया। 30 मिनट बाद फिर भेज सकते हैं।",
    nudgeDriverSent: "ड्राइवर को याद दिला दिया ✅",
    nudgeDriverNoAlert: "अभी ड्राइवर के फ़ोन तक अलर्ट नहीं पहुँचा। थोड़ा इंतज़ार करें या अपने रूट की दूसरी राइड देखें।",
    errOwnRide: "यह आपकी अपनी राइड है, इस पर सीट बुक नहीं कर सकते। टेस्ट करना हो तो दूसरे अकाउंट से करें।",
    errAlreadyRequested: "आप इस राइड पर पहले ही सीट माँग चुके हैं। 'मेरी बुकिंग' में देखें।",
    nearbyHeading: "आस-पास की राइड",
    nearbyOnlyNote: "आपके ठीक रास्ते पर अभी कोई राइड नहीं।",
    nearbyNote: "पिकअप या ड्रॉप आपके इलाके में ही है, बस पता बिल्कुल वही नहीं। बुक करने से पहले रास्ता देखें और ड्राइवर से पूछ लें।",
    nearbyBadge: "आस-पास का इलाका",
    refProgramSection: "रेफ़रल प्रोग्राम",
    refPrizeHint: "ज़रूरी नहीं। अगर यहाँ इनाम लिखेंगे (जैसे \"हर महीने टॉप 3 को Margshri टी-शर्ट\"), तो वह रेफ़रल पोस्टर पर दिखेगा। इनाम न देना हो तो खाली छोड़ें।",
    refPrizePlaceholder: "जैसे हर महीने टॉप 3 को Margshri टी-शर्ट",
    refAdminBoard: "रेफ़रल लीडरबोर्ड",
    refThisMonth: "इस महीने",
    refTotal: "कुल",
    adminPanel: "एडमिन पैनल",
    addPhone: "+ फ़ोन नंबर जोड़ें",
    usersTotal: "कुल यूज़र",
    usersAlertsOn: "अलर्ट चालू (यूज़र)",
    usersAlertsOnSub: "{b} बंद / नहीं चल सकते · {n} से अभी पूछा नहीं",
    notifLabel_on: "अलर्ट चालू",
    notifLabel_off: "अलर्ट चालू नहीं",
    notifLabel_blocked: "बंद किए",
    notifLabel_inapp: "FB ब्राउज़र",
    notifLabel_ios_browser: "iPhone ब्राउज़र",
    notifLabel_unsupported: "सपोर्ट नहीं",
    notifLabel_checking: "",
    usersWithPhone: "मोबाइल के साथ",
    noPhoneYet: "अभी मोबाइल नहीं",
    referredByLabel: "किसके कोड से",
    editPhone: "मोबाइल नंबर बदलें",
    local: "लोकल",
    longDistance: "लॉन्ग डिस्टेंस",
    findRide: "राइड खोजें",
    from: "कहाँ से",
    to: "कहाँ तक",
    noVehiclesFound: "इस रूट पर अभी कोई वाहन उपलब्ध नहीं है।",
    guideRideTitle: "Margshri पर सवारी कैसे ढूँढें",
    guideRideSteps: ["कहाँ से और कहाँ तक जाना है लिखें, और बाइक, कार या बस चुनें।", "अपने समय और किराए के हिसाब से सवारी चुनें। चाहें तो अपना किराया भी ऑफ़र कर सकते हैं।", "रिक्वेस्ट भेजें। वाहन मालिक के स्वीकार करने पर चैट और फ़ोन नंबर मिल जाएगा।", "पिकअप पॉइंट पर मिलें, एक-दूसरे की ID देखें, और पेट्रोल-टोल का खर्च आपस में बाँटें।"],
    guideRideNoRide: "आपके रूट पर अभी सवारी नहीं है? \"मेरी रिक्वेस्ट पोस्ट करें\" से अपना रास्ता डालें, उसी रास्ते के वाहन मालिक आपको सीट ऑफ़र कर सकते हैं।",
    guideDriveTitle: "Margshri पर अपनी गाड़ी कैसे शेयर करें",
    guideDriveSteps: ["अपना रास्ता, तारीख़, समय और कितनी सीटें खाली हैं, डालें। चाहें तो बीच के स्टॉप भी जोड़ें।", "पेट्रोल-टोल बाँटने के लिए हर सीट का सही खर्च तय करें। Margshri कोई कमीशन नहीं लेता।", "उसी रास्ते के लोग रिक्वेस्ट भेजेंगे। पहले चैट करें, फिर स्वीकार करें, या इंस्टेंट बुकिंग चालू करें।", "सफ़र के बाद राइड पूरी मार्क करें और एक-दूसरे को रेटिंग दें।"],
    guideDriveRiders: "नीचे उन सवारियों को भी देख सकते हैं जिन्होंने अपना रास्ता पोस्ट किया है, और उन्हें सीट ऑफ़र कर सकते हैं।",
    faqTitle: "आम सवाल",
    faq: [["क्या Margshri मुफ़्त है?", "हाँ। सवारी पोस्ट करना और बुक करना मुफ़्त है, और Margshri कोई कमीशन नहीं लेता।"], ["भुगतान कैसे होता है?", "सवारी और वाहन मालिक खर्च पहले से तय करते हैं और सीधे कैश या UPI से चुकाते हैं। Margshri कोई भुगतान नहीं संभालता।"], ["लोकल है या लंबी दूरी?", "दोनों: शहर में रोज़ ऑफ़िस आना-जाना, और शहरों के बीच लंबा सफ़र, जैसे त्योहार पर घर जाना।"], ["क्या यह सुरक्षित है?", "फ़ोन नंबर सिर्फ़ रिक्वेस्ट स्वीकार होने के बाद दिखता है। मिलने से पहले चैट करें, मिलते समय ID देखें, और रेटिंग व रिपोर्ट बटन का उपयोग करें। Margshri खुद ID की जाँच नहीं करता।"]],
    postOwnRequestPrompt: "अपनी खुद की रिक्वेस्ट पोस्ट करें — कोई मालिक मैच होते ही आपको पता चल जाएगा।",
    dateTimePlaceholder: "तारीख़ और समय",
    seatsWanted: "कितनी सीट चाहिए",
    postMyRequest: "मेरी रिक्वेस्ट पोस्ट करें",
    seatsOpen: "सीट खाली हैं",
    sendRequest: "रिक्वेस्ट भेजें",
    myRequests: "मेरी रिक्वेस्ट्स",
    myPostedRequests: "मेरी पोस्ट की गई रिक्वेस्ट्स (ओपन सर्च)",
    cancel: "रद्द करें",
    rateOwner: "मालिक को रेट करें",
    postYourVehicle: "अपना वाहन पोस्ट करें",
    dateTimeExample: "तारीख़ और समय जैसे आज, शाम 5 बजे",
    seats: "सीटें",
    pricePerSeat: "प्रति सीट किराया (₹)",
    perSeatSuffix: "₹/सीट",
    lblDate: "तारीख़",
    lblTime: "समय",
    lblVehicleName: "वाहन का नाम",
    lblVehicleNumber: "वाहन नंबर",
    lblDuration: "अनुमानित समय",
    optional: "वैकल्पिक",
    requiredNote: "* वाले खाने भरना ज़रूरी है।",
    errFrom: "कहाँ से चलेंगे, लिखें",
    errTo: "कहाँ तक जाएँगे, लिखें",
    errSameRoute: "कहाँ से और कहाँ तक एक जैसे नहीं हो सकते",
    errDate: "तारीख़ चुनें",
    errTime: "समय चुनें",
    errPast: "यह तारीख़ और समय निकल चुका है",
    errSeats: "सीटें लिखें (1 से {max})",
    errPrice: "प्रति सीट किराया लिखें (₹1 से ₹10,000)",
    errFixForm: "लाल रंग वाले खाने भरें।",
    tabDriverFound: "ड्राइवर मिला",
    tabSearching: "खोज जारी",
    tabExpired: "समाप्त",
    emptyDriverFound: "अभी किसी ड्राइवर ने स्वीकार नहीं किया। स्वीकार होने पर यहाँ दिखेगा।",
    emptySearching: "अभी कोई खुली रिक्वेस्ट नहीं।",
    emptyPastPosts: "अभी कोई पुरानी सवारी नहीं।",
    emptyExpired: "कोई समाप्त रिक्वेस्ट नहीं।",
    stDriverFound: "ड्राइवर मिल गया",
    stSearching: "ड्राइवर की खोज जारी",
    stExpiredNoDriver: "समाप्त: कोई ड्राइवर नहीं मिला",
    notYet: "अभी नहीं",
    tabOpenSeats: "सीट खाली",
    popularRoutes: "लोकप्रिय कारपूल रूट",
    shareRide: "शेयर",
    notifTitle: "नोटिफिकेशन चालू करें",
    notifBody: "कोई सीट माँगे, आपकी रिक्वेस्ट स्वीकार हो या मैसेज आए, तुरंत पता चलेगा।",
    notifOn: "चालू करें",
    notifLater: "बाद में",
    notifBlocked: "नोटिफिकेशन बंद हैं। ब्राउज़र सेटिंग (ताले का निशान → Notifications) से चालू करें।",
    notifDone: "नोटिफिकेशन चालू हैं ✅",
    sharedWithYou: "आपके साथ शेयर की गई राइड",
    sharedRideGone: "यह शेयर की गई राइड भर चुकी है या निकल चुकी है। ये रहीं दूसरी राइड्स।",
    shareRideSeats: "{n} सीट खाली",
    shareRideCta: "सीट बुक करें",
    shareRideFooter: "मार्गश्री: एक रास्ता, सब साथ",
    errStatusSave: "स्थिति अपडेट नहीं हो सकी। कृपया दोबारा कोशिश करें।",
    errRequestSave: "आपकी रिक्वेस्ट नहीं भेजी जा सकी। कृपया दोबारा कोशिश करें।",
    errVehicleSave: "आपका वाहन पोस्ट नहीं हो सका। कृपया दोबारा कोशिश करें।",
    errVehicleRemove: "वाहन हटाया नहीं जा सका। कृपया दोबारा कोशिश करें।",
    errSettingsSave: "सेटिंग सेव नहीं हो सकी। कृपया दोबारा कोशिश करें।",
    errGenericSave: "सेव नहीं हो सका। कृपया दोबारा कोशिश करें।",
    errRiderPostsLoad: "राइड रिक्वेस्ट लोड नहीं हो सकीं। कृपया अपना इंटरनेट जाँचें।",
    errReviewsLoad: "रिव्यू लोड नहीं हो सके। कृपया अपना इंटरनेट जाँचें।",
    errReviewSave: "आपका रिव्यू सबमिट नहीं हो सका। कृपया दोबारा कोशिश करें।",
    errRequestsLoad: "बुकिंग लोड नहीं हो सकीं। कृपया अपना इंटरनेट जाँचें।",
    errRequestCancel: "रिक्वेस्ट रद्द नहीं हो सकी। कृपया दोबारा कोशिश करें।",
    errPhoneSave: "आपका फ़ोन नंबर सेव नहीं हो सका। कृपया दोबारा कोशिश करें।",
    errMessagesLoad: "संदेश लोड नहीं हो सके। कृपया अपना इंटरनेट जाँचें।",
    errMessageSend: "संदेश नहीं भेजा जा सका। कृपया दोबारा कोशिश करें।",
    errConnect: "मार्गश्री से कनेक्ट नहीं हो सका। कृपया अपना इंटरनेट जाँचें और दोबारा कोशिश करें।",
    errFeedbackSave: "आपका फ़ीडबैक सबमिट नहीं हो सका। कृपया दोबारा कोशिश करें।",
    errComplaintSave: "आपकी शिकायत सबमिट नहीं हो सकी। कृपया दोबारा कोशिश करें।",
    errComplaintDelete: "शिकायत हटाई नहीं जा सकी। कृपया दोबारा कोशिश करें।",
    errCancel: "बुकिंग रद्द नहीं हो सकी। कृपया दोबारा कोशिश करें।",
    errBookingDelete: "बुकिंग हटाई नहीं जा सकी। कृपया दोबारा कोशिश करें।",
    errBlock: "इस उपयोगकर्ता को ब्लॉक नहीं किया जा सका। कृपया दोबारा कोशिश करें।",
    errSeatsLeft: "सिर्फ़ {n} सीट बची है।",
    errSeatsTooMany: "सिर्फ़ {n} सीट बची है, जबकि इस रिक्वेस्ट में {m} सीट माँगी गई है। इसे अस्वीकार करें या सवारी से सीट कम करने को कहें।",
    budgetPerSeat: "प्रति सीट बजट",
    budgetHint: "वैकल्पिक। मालिक को अंदाज़ा मिलता है; आख़िरी किराया मालिक भेजेगा।",
    riderBudget: "बजट",
    offerTitle: "राइड ऑफर करें",
    offerPriceLabel: "आपका प्रति सीट किराया",
    offerPriceHint: "सिर्फ़ खर्च बाँटना: पेट्रोल और टोल, कोई मुनाफ़ा नहीं। सवारी को मिलने से पहले यह किराया दिखेगा।",
    sendOffer: "ऑफर भेजें",
    yourOffer: "आपका ऑफर",
    ownerPrice: "मालिक का किराया",
    errOfferPrice: "प्रति सीट किराया लिखें (₹1 से ₹10,000)",
    filterPickup: "कहाँ से",
    filterDrop: "कहाँ तक",
    dayAll: "सभी तारीख़ें",
    dayToday: "आज",
    dayTomorrow: "कल",
    dayWeek: "अगले 7 दिन",
    dayPick: "तारीख़ चुनें",
    dayShowAll: "सभी तारीख़ें देखें",
    ridersCount: "{n} सवारी",
    noRidersMatch: "इन फ़िल्टर से कोई सवारी नहीं मिली।",
    clearFilters: "फ़िल्टर हटाएँ",
    perSeatShort: "/सीट",
    officeCarpool: "नोएडा ऑफ़िस कारपूल",
    tabFull: "फ़ुल",
    emptyOpenSeats: "खाली सीट वाली कोई आने वाली सवारी नहीं।",
    emptyFull: "कोई पूरी भरी सवारी नहीं।",
    emptyPastVehicles: "अभी कोई पुरानी सवारी नहीं।",
    stSeatsLeft: "{t} में से {n} सीट खाली",
    stFull: "फ़ुल: सारी सीटें बुक",
    stRideOver: "सवारी का समय निकल गया",
    bookedCount: "{n} बुक",
    newRequestsCount: "{n} नई रिक्वेस्ट",
    yourOffer: "आपका ऑफर:",
    expired: "समय समाप्त",
    riderOffered: "यात्री ने ऑफर किया",
    listedWas: "लिस्टेड था",
    durationPlaceholder: "अनुमानित समय जैसे 3 घंटे",
    vehicleNamePlaceholder: "वाहन का नाम/मॉडल जैसे Swift Dzire",
    vehicleNumberPlaceholder: "वाहन नंबर जैसे UP16 AB 1234",
    bookingTypeHeading: "बुकिंग का प्रकार",
    approvalRequired: "मंज़ूरी ज़रूरी",
    instantBooking: "तुरंत बुकिंग",
    instantBookingHint: "अगर सीटें उपलब्ध हैं, तो रिक्वेस्ट बिना आपकी मंज़ूरी के तुरंत बुक हो जाएगी।",
    approvalRequiredHint: "आपको हर रिक्वेस्ट खुद स्वीकार करनी होगी।",
    instantBookingBadge: "⚡ तुरंत बुकिंग",
    settingsTab: "सेटिंग्स",
    announcementSection: "घोषणा बैनर",
    announcementActiveLabel: "होमपेज पर घोषणा दिखाएं",
    announcementPlaceholder: "जैसे 🎉 नया: Instant Booking अब उपलब्ध है!",
    adsenseSection: "Google AdSense",
    adsenseHint: "जब आपका AdSense आवेदन स्वीकृत हो जाए, यहां Client ID और Slot ID डालें — ads अपने आप दिखने लगेंगे, कोई कोड बदलने की ज़रूरत नहीं।",
    adsenseClientPlaceholder: "Client ID जैसे ca-pub-1234567890123456",
    adsenseSlotPlaceholder: "Slot ID जैसे 1234567890",
    saveSettingsBtn: "सेटिंग्स सेव करें",
    settingsSavedMsg: "✅ सेव हो गया!",
    durationHint: "इस राइड में कितना समय लगेगा? इससे यात्रियों को पता चलेगा वे कब पहुंचेंगे।",
    estimatedArrival: "अनुमानित पहुंचने का समय",
    totalEarnings: "कुल कमाई",
    fromCompletedRides: "पूरी हुई राइड्स से",
    postingFor: "पोस्ट कर रहे हैं:",
    modeChangeNote: "मोड के लिए (ऊपर से बदलें)",
    routeType: "रूट का प्रकार",
    direct: "सीधा (कोई स्टॉप नहीं)",
    multiStop: "मल्टी-स्टॉप रूट",
    addStop: "+ स्टॉप जोड़ें",
    postVehicle: "वाहन पोस्ट करें",
    repeatLabel: "यह राइड दोहराएँ (रोज़ की ऑफ़िस ट्रिप)",
    repeatHint: "चुने हुए दिनों पर यही राइड एक बार में पोस्ट हो जाएगी।",
    repeatWeeks1: "1 हफ़्ता",
    repeatWeeks2: "2 हफ़्ते",
    repeatPreview: "{n} राइड पोस्ट होंगी",
    repeatPosted: "{n} राइड पोस्ट हो गईं। हर राइड को 'मेरे पोस्ट किए वाहन' में अलग से बदल या रद्द कर सकते हैं।",
    errRepeatDays: "ऊपर दी गई तारीख़ से कम से कम एक दिन चुनें।",
    alertTitle: "इस रूट पर राइड आते ही सूचना पाएँ",
    alertBtn: "🔔 मुझे बताएँ",
    alertSet: "✅ इस रूट का अलर्ट चालू है। राइड पोस्ट होते ही फ़ोन पर सूचना मिलेगी।",
    alertSaved: "रूट अलर्ट सेव हो गया। इस रूट पर राइड पोस्ट होते ही सूचना मिलेगी।",
    alertNeedFromTo: "अलर्ट लगाने के लिए ऊपर कहाँ से और कहाँ तक, दोनों भरें।",
    alertMax: "आप ज़्यादा से ज़्यादा 5 रूट अलर्ट रख सकते हैं। नया जोड़ने के लिए एक हटाएँ।",
    alertNeedsNotif: "रूट अलर्ट के लिए नोटिफ़िकेशन की अनुमति दें। iPhone पर पहले Margshri को होम स्क्रीन पर जोड़ें।",
    myAlerts: "मेरे रूट अलर्ट",
    alertRemoved: "रूट अलर्ट हटा दिया गया।",
    alertExpiry: "अलर्ट 30 दिन तक चालू रहता है।",
    ridersLookingForRide: "राइड ढूंढ रहे यात्री",
    noRidersSearching: "अभी कोई यात्री खोज नहीं रहा है।",
    offerRide: "राइड ऑफर करें",
    incomingRequests: "आने वाली रिक्वेस्ट्स",
    noRequestsYet: "अभी कोई रिक्वेस्ट नहीं आई।",
    rideDone: "राइड पूरी हुई",
    noShow: "नहीं आया",
    rateRider: "यात्री को रेट करें",
    myPostedVehicles: "मेरे पोस्ट किए वाहन",
    remove: "हटाएं",
    seatsLeft: "सीटें बची हैं",
    save: "सेव करें",
    submit: "सबमिट करें",
    close: "बंद करें",
    understood: "समझ गया, आगे बढ़ते हैं",
    idCheckReminder: "🪪 मिलते समय एक-दूसरे को अपना असली ID (आधार/लाइसेंस) दिखाकर स्वयं सत्यापित कर लें — यह सुरक्षित रहेगा।",
    costSharingNotice: "⚖️ यह केवल कॉस्ट-शेयरिंग है — इस राइड से ड्राइवर कोई लाभ (प्रॉफिट) नहीं कमाता।",
    womenOnly: "केवल महिलाएं",
    nonSmoker: "धूम्रपान-मुक्त",
    ac: "AC",
    luggage: "सामान की जगह",
    callOwner: "मालिक को कॉल करें",
    callRider: "यात्री को कॉल करें",
    typeMessage: "मैसेज लिखें...",
    noMessagesYet: "अभी कोई मैसेज नहीं है। बातचीत शुरू करें!",
    rateSomeone: "रेट करें",
    feedbackHelps: "आपकी राय दूसरों को सही फैसला लेने में मदद करती है।",
    writeSomething: "कुछ लिखना चाहेंगे? (वैकल्पिक)",
    submitRating: "रेटिंग सबमिट करें",
    addYourPhone: "अपना मोबाइल नंबर जोड़ें",
    phoneVisibilityNote: "यह सिर्फ तब दिखेगा जब आपकी बुकिंग कन्फर्म (स्वीकृत) हो जाए — ताकि आप दोनों सीधे बात कर सकें।",
    phonePlaceholder: "जैसे 98765 43210",
    reportComplaintAbout: "रिपोर्ट / शिकायत — विषय",
    reportHelpText: "बताएं क्या समस्या हुई। एडमिन इसे देखेगा और ज़रूरत पड़ने पर कार्रवाई करेगा।",
    writeYourComplaint: "अपनी शिकायत लिखें...",
    submitComplaint: "शिकायत सबमिट करें",
    installOnIphoneTitle: "iPhone पर इंस्टॉल करने के लिए",
    installStep1: "नीचे Share आइकन (तीर वाला बॉक्स) पर टैप करें",
    installStep2: "स्क्रॉल करें और \"Add to Home Screen\" पर टैप करें",
    installStep3: "ऊपर-दाईं ओर \"Add\" दबाएं — Margshri आइकन आपकी होम स्क्रीन पर आ जाएगा",
    gotIt: "समझ गया",
    reviewsFor: "की समीक्षाएं",
    noReviewsYet: "अभी कोई समीक्षा नहीं है।",
    goBack: "← वापस",
    overview: "ओवरव्यू",
    vehiclesTab: "वाहन",
    bookingsTab: "बुकिंग्स",
    complaintsTab: "शिकायतें",
    blockedTab: "ब्लॉक किए गए",
    totalVehicles: "कुल वाहन",
    totalBookings: "कुल बुकिंग्स (सभी रिक्वेस्ट)",
    ridesCompleted: "पूरी हुई राइड्स",
    ridesCompletedSub: "{n} सीटें · ड्राइवर ने पूरा मार्क किया",
    ridesDoneUnmarked: "समय निकल गया, मार्क नहीं हुई",
    ridesDoneUnmarkedSub: "स्वीकार थी, शायद पूरी हुई। ड्राइवर से 'पूरा' दबवाएँ",
    ridesUpcomingConfirmed: "पक्की, आने वाली",
    ridesCancelledDeclined: "मना / रद्द / नहीं आया",
    openRiderRequests: "खुली यात्री रिक्वेस्ट्स",
    missedRiderRequests: "छूटी यात्री रिक्वेस्ट (30 दिन)",
    openComplaints: "खुली शिकायतें",
    blockedUsers: "ब्लॉक किए गए यूज़र",
    totalReviews: "कुल समीक्षाएं",
    noVehiclesAdmin: "अभी कोई वाहन नहीं है।",
    noBookingsAdmin: "अभी कोई बुकिंग नहीं है।",
    noComplaintsAdmin: "अभी कोई शिकायत नहीं है।",
    noBlockedUsers: "कोई भी ब्लॉक नहीं है।",
    clearAllVehicles: "🗑 सभी वाहन हटाएं",
    clearAllBookings: "🗑 सभी बुकिंग्स हटाएं",
    clearAllComplaints: "🗑 सभी शिकायतें हटाएं",
    delete: "हटाएं",
    markResolved: "हल किया गया मार्क करें",
    reporterLabel: "रिपोर्ट करने वाला",
    aboutLabel: "किसके बारे में",
    noContactGiven: "कोई संपर्क नहीं दिया गया",
    phoneNotFound: "फ़ोन नंबर नहीं मिला",
    resolutionPlaceholder: "समाधान नोट लिखें (क्या किया गया, वैकल्पिक)...",
    goBlockUser: "ब्लॉक करने जाएं →",
    resolutionLabel: "समाधान",
    blockNewUser: "नया यूज़र ब्लॉक करें",
    blockEmailPlaceholder: "user@email.com",
    blockReasonPlaceholder: "कारण (वैकल्पिक)",
    blockUserBtn: "यूज़र ब्लॉक करें",
    unblock: "अनब्लॉक करें",
    youAreBlocked: "आपका अकाउंट ब्लॉक कर दिया गया है",
    reasonLabel: "कारण:",
    reasonNotGiven: "नहीं दिया गया",
    loading: "लोड हो रहा है...",
    activeTab: "सक्रिय",
    tabUpcoming: "आने वाली",
    tabWaiting: "जवाब बाकी",
    tabPast: "पुरानी",
    tabCancelled: "रद्द",
    emptyUpcoming: "कोई आने वाली सवारी नहीं। पक्की बुकिंग यहाँ दिखेंगी।",
    emptyWaiting: "किसी रिक्वेस्ट का जवाब बाकी नहीं है।",
    emptyPast: "अभी कोई पुरानी सवारी नहीं।",
    emptyCancelled: "कुछ भी रद्द या अस्वीकार नहीं हुआ।",
    stConfirmed: "पक्की",
    stWaitingOwner: "मालिक के जवाब का इंतज़ार",
    stNewRequest: "नई रिक्वेस्ट",
    stRidePassed: "सवारी का समय निकल गया",
    stMarkDone: "समय निकल गया: पूरी मार्क करें",
    stCompleted: "पूरी हुई",
    stNoShow: "नहीं आया",
    stCancelled: "रद्द",
    stDeclinedByOwner: "मालिक ने अस्वीकार किया",
    stDeclined: "अस्वीकार",
    stExpired: "समाप्त: जवाब नहीं आया",
    today: "आज",
    tomorrow: "कल",
    yesterday: "बीता कल",
    dateNotSet: "तारीख़ तय नहीं",
    withOwner: "मालिक",
    withRider: "सवारी",
    seatOne: "सीट",
    seatMany: "सीटें",
    perSeat: "प्रति सीट",
    btnAccept: "स्वीकार",
    btnDecline: "मना करें",
    historyTab: "इतिहास",
    noHistoryYet: "अभी कोई इतिहास नहीं है।",
    noActiveYet: "अभी कुछ भी सक्रिय नहीं है।",
    sortBy: "इस हिसाब से क्रमबद्ध करें:",
    sortTime: "समय",
    sortPriceLow: "किराया: कम से ज़्यादा",
    sortRating: "रेटिंग",
    filter: "फ़िल्टर",
    clearAll: "सभी हटाएं",
    sortByHeading: "इस हिसाब से क्रमबद्ध करें",
    earliestDeparture: "सबसे जल्दी प्रस्थान",
    lowestPrice: "सबसे कम किराया",
    departureTime: "प्रस्थान समय",
    morning: "सुबह (5 AM – 12 PM)",
    afternoon: "दोपहर (12 PM – 5 PM)",
    evening: "शाम (5 PM – 9 PM)",
    night: "रात (9 PM – 5 AM)",
    amenities: "सुविधाएं",
    showResults: "परिणाम दिखाएं",
    resultsCount: "परिणाम",
    heroHeadline: "राइड शेयर करो। खर्चा बांटो।",
    feature1Title: "लोकल और लॉन्ग डिस्टेंस",
    feature1Desc: "शहर के अंदर हो या दूसरे शहर तक, दोनों तरह की राइड यहां मिलेगी।",
    feature2Title: "सिर्फ कॉस्ट-शेयरिंग, प्रॉफिट नहीं",
    feature2Desc: "सिर्फ फ्यूल और टोल का खर्चा बंटता है — यह कोई कमर्शियल टैक्सी सेवा नहीं है।",
    feature3Title: "बाइक से बस तक — हर वाहन",
    feature3Desc: "टू-व्हीलर, कार, या बस — जो भी चला रहे हैं, अपना रूट शेयर करें।",
    howItWorksHeading: "Margshri कैसे काम करता है",
    stepPost: "पोस्ट करें",
    stepPostDesc: "मालिक अपना वाहन पोस्ट करते हैं, यात्री अपना रूट पोस्ट करते हैं।",
    stepMatch: "मैच करें",
    stepMatchDesc: "अपने रास्ते पर जा रहे किसी व्यक्ति से मैच हो जाएं।",
    stepChat: "चैट करें",
    stepChatDesc: "सीधे बात करें और विवरण तय करें।",
    stepVerify: "सत्यापित करें",
    stepVerifyDesc: "मिलते समय एक-दूसरे को अपनी ID दिखाएं।",
    stepRide: "राइड और रेटिंग",
    stepRideDesc: "यात्रा साझा करें, फिर एक-दूसरे को रेट करें।",
    appFeedback: "ऐप फीडबैक",
    appFeedbackDesc: "कोई सुझाव है या कुछ समझ नहीं आया? हमें बताएं — यह सीधे एडमिन के पास जाता है, किसी खास व्यक्ति के बारे में नहीं।",
    writeYourFeedback: "अपना फीडबैक या सुझाव लिखें...",
    submitFeedback: "फीडबैक सबमिट करें",
    feedbackTab: "फीडबैक",
    noFeedbackAdmin: "अभी कोई फीडबैक नहीं है।",
    usersTab: "यूज़र्स",
    leadsTab: "लीड्स",
    leadSt_called: "बात हुई",
    leadSmsBtn: "SMS",
    leadSmsToday: "आज SMS: {n}/{max}",
    leadCallsToday: "आज कॉल: {n}",
    leadSmsLimit: "आज {n} SMS भेज चुके हैं। आज के लिए रुकिए ताकि सिम ब्लॉक न हो। कॉल करें या कल भेजें।",
    leadCallResult: "कॉल का नतीजा:",
    leadOut_noanswer: "📵 उठाया नहीं",
    leadOut_talked: "✅ बात हुई",
    leadOut_later: "⏰ बाद में कॉल",
    leadOut_refused: "🚫 रुचि नहीं",
    leadOut_wrong: "❌ गलत नंबर",
    errFareLocal: "Margshri पेट्रोल का ख़र्च बाँटने के लिए है। शहर की राइड में किराया ₹{max} प्रति सीट या उससे कम रखें।",
    errFareOut: "किराया ₹{max} प्रति सीट या उससे कम रखें। Margshri सफ़र का ख़र्च बाँटने के लिए है, कमाई के लिए नहीं।",
    leadCallFirst: "पहले कॉल",
    leadWaToday: "आज भेजे WhatsApp: {n}/{max}।",
    leadWaTip: "पहले कॉल करें, जो हाँ कहें सिर्फ़ उन्हें WhatsApp भेजें। एक दिन में बहुत ज़्यादा भेजने पर नंबर ब्लॉक हो जाता है।",
    leadWaLimit: "आज {n} नए लोगों को मैसेज भेज चुके हैं। आज के लिए रुकिए ताकि WhatsApp नंबर ब्लॉक न करे। कॉल करें या कल भेजें।",
    rsTitle: "रूट सारांश",
    rsHint: "अगले 7 दिन की राइड्स, खुली राइडर रिक्वेस्ट, छूटी रिक्वेस्ट (समय निकल गया, कोई ड्राइवर नहीं) और पिछले 30 दिन की बुकिंग, इलाक़े के हिसाब से। कोई नाम या नंबर नहीं, स्क्रीनशॉट सुरक्षित है।",
    rsEmpty: "अभी कोई आने वाली राइड या खुली रिक्वेस्ट नहीं है।",
    rsRoute: "रूट",
    rsDrivers: "ड्राइवर",
    rsRides: "राइड्स (सीटें)",
    rsFare: "औसत किराया/सीट",
    rsRiders: "खुली रिक्वेस्ट",
    rsMissed: "छूटी 30 दिन",
    rsBookings: "बुकिंग 30 दिन",
    rsDone: "पूरी हुई 30 दिन",
    rsAction: "क्या करें",
    rsMatch: "मिलाएँ: कॉल करें",
    rsNeedRiders: "राइडर चाहिए: राइडर ऐड",
    rsNeedDrivers: "ड्राइवर चाहिए",
    leadNewShort: "नई",
    leadTotal: "कुल लीड्स",
    leadSt_new: "नई",
    leadSt_messaged: "मैसेज भेजा",
    leadSt_converted: "ऐप से जुड़े",
    leadSt_lost: "रुचि नहीं",
    leadTodo: "आज का काम",
    leadAll: "सभी",
    leadSyncBtn: "Meta से लाएँ",
    leadCheckBtn: "कनेक्शन जाँचें",
    leadConnectBtn: "पेज कनेक्ट करें",
    leadLastSync: "आख़िरी सिंक",
    leadSyncDone: "सिंक पूरा: {forms} फ़ॉर्म, {found} लीड मिलीं, {added} नई।",
    leadConnected: "✅ पेज कनेक्ट है। नई लीड्स अपने आप आएँगी।",
    leadNotConnected: "❌ पेज अभी कनेक्ट नहीं है। 'पेज कनेक्ट करें' दबाएँ।",
    leadDueBanner: "{n} लीड को आज फ़ॉलो-अप करना है।",
    leadNone: "अभी कोई लीड नहीं। सेटअप के बाद 'Meta से लाएँ' दबाएँ।",
    leadNoneHere: "इस सूची में कुछ नहीं है।",
    leadRider: "राइड चाहिए",
    leadDriver: "गाड़ी है",
    leadJoined: "ऐप पर है",
    leadWaFirst: "WhatsApp: पहला मैसेज",
    leadWaReminder: "WhatsApp: रिमाइंडर",
    leadNotePh: "नोट (जैसे: कॉल किया, सोमवार को पोस्ट करेंगे)",
    leadNoPhone: "इस लीड का फ़ोन नंबर सही नहीं है।",
    leadSaveFailed: "सेव नहीं हुआ। फिर से कोशिश करें।",
    leadPrivacyNote: "ये नंबर सिर्फ़ Margshri टीम के संपर्क के लिए हैं, जैसा फ़ॉर्म में वादा किया है। इन्हें किसी से शेयर न करें, स्क्रीनशॉट न डालें।",
    home: "होम",
    totalUsers: "कुल यूज़र्स",
    noUsersAdmin: "अभी कोई यूज़र नहीं है।",
    joinedLabel: "जुड़े:",
    lastLoginLabel: "आखिरी बार:",
    fullRoute: "(पूरा रूट)",
    yourFare: "आपका किराया",
    isReady: "तैयार है!",
    stopsInstructions: "{from} से {to} के बीच के स्टॉप जोड़ें, क्रम में, अपने किराए के साथ।",
    routeTraffic: "रास्ता और ट्रैफ़िक",
    trafficReminderTitle: "जल्द निकलना है",
    trafficReminderText: "निकलने से पहले ट्रैफ़िक देख लें। Google Maps रास्ते का जाम दिखाता है और तेज़ रास्ता बताता है।",
    quickUpdateLabel: "सवारी को तुरंत अपडेट",
    qOnWay: "🚗 मैं निकल गया हूँ, रास्ते में हूँ।",
    qLate15: "🚦 रास्ते में जाम है, लगभग 15 मिनट लेट।",
    qLate30: "🚦 भारी ट्रैफ़िक है, लगभग 30 मिनट लेट।",
    qRouteChanged: "🔀 जाम से बचने के लिए दूसरा रास्ता ले रहा हूँ।",
    qReached: "📍 मैं पिकअप पॉइंट पर पहुँच गया हूँ।",
    aapkaKahanUtrenge: "आप कहाँ उतरेंगे? (अपना स्टॉप चुनें)",
    safetyTitle: "सुरक्षा व अस्वीकरण",
    safetyIntro: "Margshri सिर्फ लोगों को एक-दूसरे से जोड़ता है — हम ID वेरिफिकेशन (KYC), बैकग्राउंड चेक, या कोई भी सेफ्टी चेक खुद नहीं करते।",
    safetyPoint1: "नाम, फ़ोटो और फ़ोन नंबर सभी स्वयं-घोषित हैं — इनका हमने सत्यापन नहीं किया है।",
    safetyPoint2: "भुगतान ऐप के बाहर (सीधे कैश/UPI से) होता है — Margshri किसी भी भुगतान को हैंडल नहीं करता।",
    safetyPoint3: "राइड से पहले खुद दूसरे व्यक्ति की पहचान सुनिश्चित करें — मिलते समय एक-दूसरे को अपना असली ID प्रूफ (आधार, लाइसेंस, आदि) दिखाकर स्वयं सत्यापित करें, और सार्वजनिक/सुरक्षित जगह पर मिलना पसंद करें।",
    safetyPoint4: "किसी भी तरह के गलत व्यवहार, उत्पीड़न, या सुरक्षा समस्या की स्थिति में तुरंत चैट के अंदर 🚩 फ़्लैग आइकन से रिपोर्ट करें।",
    safetyPoint5: "Margshri (और इसका एडमिन) किसी भी विवाद, नुकसान, या घटना के लिए ज़िम्मेदार नहीं हैं — यह ऐप अपने जोखिम पर उपयोग करें।",
    safetyAgeNote: "यदि आप 18 वर्ष से कम उम्र के हैं, तो कृपया किसी अभिभावक के बिना इस ऐप का उपयोग न करें।",
  },
};

const VEHICLES_COLLECTION = "vehicles";
const REQUESTS_COLLECTION = "requests";
const RIDER_POSTS_COLLECTION = "riderPosts";
const MESSAGES_COLLECTION = "messages";
const REVIEWS_COLLECTION = "reviews";
const PROFILES_COLLECTION = "profiles";
const COMPLAINTS_COLLECTION = "complaints";
const BLOCKS_COLLECTION = "blockedUsers";
const APP_FEEDBACK_COLLECTION = "appFeedback";
const USERS_COLLECTION = "users";
const SETTINGS_COLLECTION = "settings";
const REFERRALS_COLLECTION = "referrals"; // doc id = new user's uid (one referral per person)
const REFERRAL_CODES_COLLECTION = "referralCodes"; // doc id = code → { uid, name }
const ROUTE_ALERTS_COLLECTION = "routeAlerts"; // { uid, from, to, type, mode, lang, createdAt, expiresAt }
const MAX_ROUTE_ALERTS = 5;
// Groups free-text places into areas, so "Gaur City 2", "GNW" and "Noida Extension" count as one.
const routeArea = (place) => {
  const p = String(place || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  if (!p) return "—";
  if (/gaur city|gnw|greater noida west|noida extension|noida extn|gaur chowk|ek murti|char murti|techzone|tech zone|bisrakh|gaur saundaryam|sector 1 greater noida west/.test(p)) return "Greater Noida West";
  const sec = p.match(/sec(?:tor)?\s*-?\s*(\d{1,3})\b/);
  if (sec && !/gurgaon|gurugram|grugram|gurgram|dwarka|rohini|faridabad|greater noida/.test(p)) {
    return sec[1] === "62" || sec[1] === "63" ? "Noida Sector 62/63" : `Noida Sector ${sec[1]}`; // next to each other
  }
  if (/pari chowk|knowledge park|alpha|beta|gamma|greater noida|swarn nagri/.test(p)) return "Greater Noida";
  if (/\b(delta|omicron|zeta|chi|phi|eta|mu|xu|pi|sigma|tau)\s*-?\s*\d/.test(p)) return "Greater Noida"; // Greater Noida sectors: Delta 1, Omicron 3…
  if (/gurgaon|gurugram|grugram|gurgram|cyber city|udyog vihar/.test(p)) return "Gurugram";
  if (/ghaziabad|indirapuram|vaishali|crossing republik|crossings republik|raj nagar/.test(p)) return "Ghaziabad";
  if (/film city|botanical|noida city centre|noida city center|atta|great india/.test(p)) return "Noida (central)";
  if (/^noida\b/.test(p)) return "Noida";
  return p.split(" ").slice(0, 2).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
};
// ---- Place matching: exact + "aas-paas" (nearby) ----------------------------
// People write the same place many ways ("Sec-62", "sector62", "Noida Sector 62
// Electronic City"), and a ride's address is often a nearby landmark rather than
// the exact spot. matchLevel() returns 2 = exact, 1 = nearby (same small zone),
// 0 = no match. Keep this block identical in src/App.jsx and api/notify.mjs.
const PLACE_FIXES = [
  [/\bgr\.?\s*noida\b/g, "greater noida"],
  [/\bnoida\s*ext(n|ension)?\b/g, "noida extension"],
  [/\b(gurgaon|grugram|gurgram|gurugaon)\b/g, "gurugram"],
  [/\bsec(?:tor)?\s*-?\s*(\d{1,3})([a-z])?\b/g, (m, n, l) => "sector " + n + (l || "")],
  [/\bcrossing(s)?\s*republi[ck]\b/g, "crossings republik"],
];
const normPlace = (s) => {
  let p = " " + String(s || "").toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s-]/g, " ").replace(/\s+/g, " ").trim() + " ";
  for (const [re, to] of PLACE_FIXES) p = p.replace(re, to);
  return p.replace(/-/g, " ").replace(/\s+/g, " ").trim();
};
// Small zones of places that are a few km apart. Only zones we are sure of.
const NOIDA_SECTOR_ZONES = [
  ["n-18", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 26, 27, 28, 29]],
  ["n-centre", [21, 22, 23, 24, 25, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 50, 51, 52, 53, 54, 55, 56]],
  ["n-62", [57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69]],
  ["n-70s", [70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 110, 112, 113, 115]],
  ["n-44", [42, 43, 44, 45, 46, 47, 48, 49, 82, 92, 93, 99, 100]],
  ["n-expressway", [94, 104, 105, 106, 107, 108, 125, 126, 127, 128, 129, 130, 131]],
  ["n-137", [132, 133, 134, 135, 136, 137, 138, 140, 141, 142, 143, 144, 145, 146, 150, 151, 152, 153, 168]],
  ["n-121", [116, 117, 118, 119, 120, 121, 122, 123]],
];
const LANDMARK_ZONES = [
  ["n-62", /electronic city|fortis|ithum|sector 62 metro|noida 62/],
  ["n-18", /\batta\b|great india place|\bgip\b|film city|dlf mall of india|mall of india|wave mall|botanical garden metro/],
  ["n-centre", /city cent(re|er)|botanical|golf course noida|stellar/],
  ["n-expressway", /\bamity\b|noida expressway|advant|logix|okhla bird/],
  ["gnw", /greater noida west|noida extension|gaur city|\bgnw\b|ek murti|char murti|gaur chowk|techzone|tech zone|bisrakh|patwari|saundaryam|supertech|galaxy plaza|sector 1 west/],
  ["gn", /pari chowk|knowledge park|alpha|beta|gamma|swarn nagri|jagat farm|delta|omicron|zeta|\bchi\s*\d|\bphi\s*\d|\bmu\s*\d|\bsigma\b|greater noida/],
  ["gzb-transhindon", /indirapuram|vaishali|vasundhara|kaushambi|shipra|ahinsa khand|nyay khand|shakti khand|gyan khand|abhay khand|vaibhav khand/],
  ["gzb-nh24", /crossings republik|vijay nagar|lal kuan|siddharth vihar|pratap vihar/],
  ["gzb-rne", /raj nagar extension|raj nagar|rne\b/],
  ["east-delhi", /mayur vihar|laxmi nagar|akshardham|anand vihar|preet vihar|patparganj|nirman vihar|new ashok nagar|kondli|khichripur/],
  ["gurugram", /gurugram|cyber city|udyog vihar|golf course road|sohna road|manesar|mg road gurugram|huda city/],
];
const placeZone = (s) => {
  const p = normPlace(s);
  if (!p) return null;
  for (const [zone, re] of LANDMARK_ZONES) {
    if (zone === "gn" && /greater noida west|noida extension/.test(p)) continue;
    if (re.test(p)) return zone;
  }
  const sec = p.match(/\bsector (\d{1,3})\b/);
  if (sec && !/gurugram|dwarka|rohini|faridabad|greater noida/.test(p)) {
    const n = Number(sec[1]);
    for (const [zone, list] of NOIDA_SECTOR_ZONES) if (list.includes(n)) return zone;
  }
  return null;
};
const PLACE_STOP = new Set(["near", "the", "to", "se", "ke", "ka", "ki", "paas", "pass", "road", "rd", "opp", "opposite", "gate", "no", "and", "uttar", "pradesh", "up", "india", "ncr", "delhi ncr"]);
const placeTokens = (p) => p.split(" ").filter((w) => w && !PLACE_STOP.has(w));
// A query that names a whole area ("Noida", "GNW", "Ghaziabad") matches every place in it.
const AREA_ONLY = /^(noida|greater noida|greater noida west|noida extension|gnw|ghaziabad|gurugram|delhi|new delhi|east delhi|faridabad)$/;
const matchLevel = (query, place) => {
  const q = normPlace(query);
  if (!q) return 2;
  const p = normPlace(place);
  if (!p) return 0;
  if (p.includes(q)) return 2;
  if (AREA_ONLY.test(q)) {
    if (q === "gnw" || q === "noida extension" || q === "greater noida west") return placeZone(p) === "gnw" ? 2 : 0;
    if (q === "ghaziabad") return /^gzb/.test(placeZone(p) || "") || p.includes("ghaziabad") ? 2 : 0;
    if (q === "greater noida") return placeZone(p) === "gn" ? 2 : 0;
    if (q === "noida") return /^n-/.test(placeZone(p) || "") ? 2 : 0;
    if (q === "east delhi" || q === "delhi" || q === "new delhi") return placeZone(p) === "east-delhi" ? 1 : 0;
    return 0;
  }
  const qs = q.match(/\bsector (\d{1,3})\b/), ps = p.match(/\bsector (\d{1,3})\b/);
  const qt = placeTokens(q);
  if (qt.length && qt.every((w) => p.includes(w))) return 2;
  if (p.length >= 5 && q.includes(p)) return 2;
  if (qs && ps && qs[1] === ps[1] && !/gurugram|greater noida/.test(q + " " + p)) return 2;
  const zq = placeZone(q);
  if (zq && zq === placeZone(p)) return 1;
  return 0;
};
// -----------------------------------------------------------------------------
// ---- Place suggestions --------------------------------------------------------
// Our own list of common pickup/drop points in Noida, Greater Noida, Greater Noida
// West, Ghaziabad, East Delhi and Gurugram, so drivers and riders pick the same
// clear name ("Pari Chowk, Greater Noida") instead of odd map names. Format:
// "Name, Area|extra words people type". Online search (Photon) is only a fallback.
const NCR_PLACES_RAW = [
  // Greater Noida West (Noida Extension)
  "Gaur City 1, Greater Noida West|gaur city noida extension gnw", "Gaur City 2, Greater Noida West|gaur city noida extension gnw",
  "Gaur Chowk (Ek Murti), Greater Noida West|ek murti gol chakkar gnw", "Char Murti Chowk, Greater Noida West|char murti gnw",
  "Gaur City Mall, Greater Noida West|gnw", "Techzone 4, Greater Noida West|tech zone gnw", "Bisrakh, Greater Noida West|bisrakh jalalpur gnw",
  "Supertech Ecovillage 1, Greater Noida West|eco village gnw", "Supertech Ecovillage 2, Greater Noida West|eco village gnw",
  "Supertech Ecovillage 3, Greater Noida West|eco village gnw", "Galaxy Plaza, Greater Noida West|gnw", "Patwari, Greater Noida West|gnw",
  "Panchsheel Greens, Greater Noida West|gnw", "Mahagun Mywoods, Greater Noida West|gnw", "Amrapali Leisure Valley, Greater Noida West|gnw",
  "Nirala Estate, Greater Noida West|gnw", "Cherry County, Greater Noida West|gnw", "Sector 1, Greater Noida West|gnw noida extension",
  "Sector 16B, Greater Noida West|gnw", "Shahberi, Greater Noida West|gnw", "Haibatpur, Greater Noida West|gnw", "Gaur Saundaryam, Greater Noida West|gnw",
  "Ace City, Greater Noida West|gnw", "Arihant Arden, Greater Noida West|gnw", "Kisan Chowk, Greater Noida West|gnw",
  // Greater Noida
  "Pari Chowk, Greater Noida|pari chowk gr noida", "Alpha 1, Greater Noida", "Alpha 2, Greater Noida", "Beta 1, Greater Noida", "Beta 2, Greater Noida",
  "Gamma 1, Greater Noida", "Gamma 2, Greater Noida", "Delta 1, Greater Noida", "Delta 2, Greater Noida", "Delta 3, Greater Noida",
  "Omicron 1, Greater Noida", "Omicron 2, Greater Noida", "Omicron 3, Greater Noida", "Mu 1, Greater Noida", "Mu 2, Greater Noida",
  "Zeta 1, Greater Noida", "Chi 1, Greater Noida", "Phi 1, Greater Noida", "Sigma 1, Greater Noida", "Swarn Nagri, Greater Noida",
  "Knowledge Park 1, Greater Noida|kp 1", "Knowledge Park 2, Greater Noida|kp 2", "Knowledge Park 3, Greater Noida|kp 3", "Knowledge Park 5, Greater Noida|kp 5",
  "Jagat Farm, Greater Noida", "Kasna, Greater Noida", "Surajpur, Greater Noida", "Greater Noida Depot Metro|depot", "India Expo Mart, Greater Noida|expo",
  "Sharda University, Greater Noida", "Galgotias University, Greater Noida", "GNIOT, Greater Noida", "Dadri, Greater Noida", "Ecotech 3, Greater Noida",
  // Noida landmarks
  "Sector 62, Noida|electronic city sec 62", "Electronic City Metro, Sector 62, Noida|sec 62", "Fortis Hospital, Sector 62, Noida|sec 62",
  "Sector 63, Noida|sec 63", "Sector 59, Noida", "Sector 58, Noida", "Sector 64, Noida", "Sector 65, Noida",
  "Sector 18 (Atta Market), Noida|sec 18 atta", "Noida City Centre Metro, Sector 32|city center", "Botanical Garden Metro, Noida|sector 38",
  "Film City, Sector 16A, Noida", "Sector 15 Metro, Noida", "Sector 16 Metro, Noida", "Golf Course Metro, Noida", "Sector 50, Noida", "Sector 51, Noida",
  "Sector 52 Metro, Noida", "Sector 76, Noida", "Sector 78, Noida", "Sector 44, Noida", "Mahamaya Flyover, Noida", "Sector 71, Noida", "Sector 70, Noida",
  "Sector 93, Noida", "Sector 104, Noida", "Sector 125 (Amity), Noida|amity university", "Sector 126, Noida", "Sector 127, Noida", "Sector 128, Noida",
  "Sector 132, Noida", "Sector 135, Noida", "Sector 137, Noida", "Sector 142, Noida", "Sector 143, Noida", "Sector 144, Noida", "Sector 150, Noida",
  "Sector 168, Noida", "Sector 120, Noida", "Sector 121, Noida", "Sector 119, Noida", "Sector 122, Noida", "Sector 75, Noida", "Sector 137 Metro, Noida",
  "Pari Chowk Metro, Greater Noida", "Noida Sector 2, Noida", "Sector 3, Noida", "Sector 6, Noida", "Sector 8, Noida", "Sector 10, Noida", "Sector 12, Noida",
  "Sector 22, Noida", "Sector 27, Noida", "Sector 29, Noida", "Sector 34, Noida", "Sector 37, Noida", "Sector 41, Noida", "Sector 45, Noida", "Sector 46, Noida",
  "Sector 49, Noida", "Sector 53, Noida", "Sector 55, Noida", "Sector 57, Noida", "Sector 61, Noida", "Sector 66, Noida", "Sector 67, Noida", "Sector 72, Noida",
  "Sector 73, Noida", "Sector 74, Noida", "Sector 77, Noida", "Sector 79, Noida", "Sector 82, Noida", "Sector 99, Noida", "Sector 100, Noida", "Sector 105, Noida",
  "Sector 107, Noida", "Sector 108, Noida", "Sector 110, Noida", "Sector 115, Noida", "Sector 116, Noida", "Sector 117, Noida", "Sector 118, Noida",
  "Hoshiyarpur, Sector 51, Noida", "Khoda Colony, Noida|khora", "Chhalera, Noida", "Mamura, Noida", "Bhangel, Noida", "Parthala Chowk, Noida",
  // Ghaziabad
  "Indirapuram, Ghaziabad", "Shakti Khand, Indirapuram", "Niti Khand, Indirapuram", "Ahinsa Khand, Indirapuram", "Gyan Khand, Indirapuram",
  "Nyay Khand, Indirapuram", "Abhay Khand, Indirapuram", "Vaibhav Khand, Indirapuram", "Shipra Mall, Indirapuram", "Vaishali Metro, Ghaziabad",
  "Vaishali Sector 4, Ghaziabad", "Vasundhara, Ghaziabad", "Kaushambi Metro, Ghaziabad", "Raj Nagar Extension, Ghaziabad|rne",
  "Crossings Republik, Ghaziabad|crossing republic", "Vijay Nagar, Ghaziabad", "Lal Kuan, Ghaziabad", "Mohan Nagar, Ghaziabad",
  "Ghaziabad Railway Station", "Old Bus Stand, Ghaziabad", "New Bus Stand, Ghaziabad", "Dasna, Ghaziabad", "Shastri Nagar, Ghaziabad",
  "Govindpuram, Ghaziabad", "Pratap Vihar, Ghaziabad", "Sahibabad, Ghaziabad", "Shalimar Garden, Ghaziabad", "Kavi Nagar, Ghaziabad",
  "Raj Nagar, Ghaziabad", "Nehru Nagar, Ghaziabad", "Siddharth Vihar, Ghaziabad", "Noor Nagar, Ghaziabad", "Muradnagar, Ghaziabad", "Modinagar, Ghaziabad",
  // Delhi
  "Akshardham Metro, Delhi", "Mayur Vihar Phase 1, Delhi", "Mayur Vihar Phase 3, Delhi", "Anand Vihar ISBT, Delhi", "Laxmi Nagar, Delhi",
  "Preet Vihar, Delhi", "Patparganj, Delhi", "New Ashok Nagar, Delhi", "Kalindi Kunj, Delhi", "Nehru Place, Delhi", "Connaught Place, Delhi|cp",
  "New Delhi Railway Station", "Kashmere Gate ISBT, Delhi", "Sarai Kale Khan ISBT, Delhi", "Hazrat Nizamuddin Station, Delhi", "Okhla, Delhi",
  "Saket, Delhi", "Dwarka, Delhi", "Rohini, Delhi", "Lajpat Nagar, Delhi", "IGI Airport Terminal 1, Delhi|airport", "IGI Airport Terminal 3, Delhi|airport",
  // Gurugram
  "Cyber City, Gurugram|gurgaon", "Udyog Vihar, Gurugram|gurgaon", "Golf Course Road, Gurugram|gurgaon", "Sohna Road, Gurugram|gurgaon",
  "Millennium City Centre Metro, Gurugram|huda city centre gurgaon", "IFFCO Chowk, Gurugram|gurgaon", "MG Road, Gurugram|gurgaon", "Manesar, Gurugram|gurgaon",
  // Faridabad and nearby towns
  "Faridabad", "Badarpur, Delhi", "Hapur", "Meerut", "Garhmukteshwar", "Bulandshahr", "Aligarh", "Khurja", "Jewar", "Noida International Airport, Jewar",
  // Long trips
  "Agra", "Mathura", "Vrindavan", "Jaipur", "Lucknow", "Kanpur", "Dehradun", "Haridwar", "Rishikesh", "Chandigarh", "Moradabad", "Bareilly", "Varanasi", "Prayagraj",
];
const NCR_PLACES = NCR_PLACES_RAW.map((s) => {
  const [label, extra = ""] = s.split("|");
  return { label, key: normPlace(label + " " + extra) };
});
const POPULAR_PLACES = ["Gaur City 1, Greater Noida West", "Sector 62, Noida", "Pari Chowk, Greater Noida", "Indirapuram, Ghaziabad", "Sector 18 (Atta Market), Noida", "Noida City Centre Metro, Sector 32"];
const suggestPlaces = (q, max = 6) => {
  const n = normPlace(q);
  if (!n) return [];
  const words = n.split(" ").filter(Boolean);
  const scored = [];
  for (const p of NCR_PLACES) {
    const lab = normPlace(p.label);
    let score = 0;
    if (lab.startsWith(n)) score = 4;
    else if (p.key.split(" ").some((w) => w.startsWith(n))) score = 3;
    else if (words.every((w) => p.key.split(" ").some((k) => k.startsWith(w)))) score = 2;
    else if (p.key.includes(n)) score = 1;
    if (score) scored.push([score, p.label.length, p.label]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  return scored.slice(0, max).map((x) => x[2]);
};
// -------------------------------------------------------------------------------
// Fare caps: Margshri is cost-sharing, not a taxi. A city ride's petrol share rarely passes ₹150/seat.
const MAX_FARE_LOCAL = 150;
const MAX_FARE_OUTSTATION = 2500;
// WhatsApp limits a number that messages many strangers in one day. Stay well below it.
const LEAD_WA_DAILY_LIMIT = 15;
const LEADS_COLLECTION = "leads"; // Meta Lead Ads, saved by api/leads.mjs. Admin only.
const LEAD_STATUSES = ["new", "called", "messaged", "converted", "lost"];
// Result of a call, tapped by the admin right after calling.
const LEAD_CALL_OUTCOMES = ["noanswer", "talked", "later", "refused", "wrong"];
// Personal SIMs that send many SMS in a day can be flagged by the operator. Stay low.
const LEAD_SMS_DAILY_LIMIT = 30;
// Short plain-text SMS (no emoji, so it stays one or two SMS long).
const leadSms = (lead) => {
  const name = leadFirstName(lead);
  const hi = name ? `Namaste ${name} ji,` : "Namaste,";
  if (lead.type === "rider") {
    return `${hi} Margshri se. Aapne ride ke liye form bhara tha. Apna route daal kar ride dhundhiye: https://margshri.in/ride - gaadi na mile to Notify me dabaiye. Free, koi commission nahi.`;
  }
  return `${hi} Margshri se. Aapne carpool form bhara tha. Apni khaali seat 2 minute mein post kijiye: https://margshri.in/drive - petrol ka kharcha share hoga. Free, koi commission nahi.`;
};
const LEAD_FOLLOWUP_MS = 2 * 24 * 60 * 60 * 1000; // remind admin after 2 days without progress
const leadDigits10 = (p) => String(p || "").replace(/\D/g, "").slice(-10);
const leadRoute = (lead) => {
  const entries = Object.entries(lead.answers || {});
  const hit = entries.find(([k]) => /route|रूट/i.test(k)) || entries.find(([, v]) => /\bse\b|→/i.test(v));
  const v = hit ? String(hit[1]) : "";
  return v && !/koi aur/i.test(v) ? v : "";
};
const leadFirstName = (lead) => (String(lead.name || "").trim().split(/\s+/)[0] || "").slice(0, 30);
// WhatsApp texts the admin sends to leads. Hinglish, because that is how the ad and form talk.
const leadMessage = (lead, kind) => {
  const name = leadFirstName(lead);
  const hi = name ? `Namaste ${name} ji 🙏` : "Namaste 🙏";
  const route = leadRoute(lead);
  if (kind === "reminder") {
    return `${hi} Margshri se ek chhota sa reminder. Ride post ya book karne mein koi dikkat aa rahi ho to bataiye, main madad kar dunga. 👉 margshri.in`;
  }
  if (lead.type === "rider") {
    return `${hi} Main Margshri se bol raha hoon. Aapne ride ke liye form bhara tha, shukriya!\n\nmargshri.in/ride par apna route${route ? ` (${route})` : ""} daal kar ride dhundh sakte hain. Abhi ride na mile to "Notify me" daba dijiye, us route par gaadi aate hi phone par alert aa jayega.\n\nFree hai, koi commission nahi. Koi sawaal ho to yahin reply kijiye.`;
  }
  return `${hi} Main Margshri se bol raha hoon. Aapne hamare ad par form bhara tha, shukriya!\n\nAap roz ${route || "apne route par"} jaate hain to apni khaali seat margshri.in/drive par 2 minute mein post kar dijiye. Petrol ka kharcha share ho jayega.\n\nFree hai, koi commission nahi. Koi sawaal ho to yahin reply kijiye.`;
};
// Meta Pixel: tells Meta which ad visitors actually signed up / posted, so ads find more such people.
// Turned on only when VITE_META_PIXEL_ID is set in Vercel. Pixel ID is not a secret.
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID || "";
// eventID lets Meta merge the browser copy and the server (Conversions API) copy
// of the same event, so one signup is counted once, not twice.
const metaTrack = (event, params = {}, custom = false, eventID = "") => {
  try {
    if (!window.fbq) return;
    const id = eventID || `${event}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    window.fbq(custom ? "trackCustom" : "track", event, params, { eventID: id });
  } catch {}
};
const FCM_TOKENS_COLLECTION = "fcmTokens"; // doc id = uid → { tokens: [...] } (this person's phones)
// Public Web Push key from Firebase Console → Project settings → Cloud Messaging → Web Push certificates.
// Set it in Vercel as VITE_FCM_VAPID_KEY. Without it, notifications simply stay off.
const FCM_VAPID_KEY = (import.meta.env && import.meta.env.VITE_FCM_VAPID_KEY) || "";

// Dates (yyyy-mm-dd) from startDate for `weeks` weeks whose weekday (0 = Sunday) is in `days`.
function repeatDates(startDate, days, weeks) {
  const out = [];
  const [y, m, d] = String(startDate || "").split("-").map(Number);
  if (!y || !m || !d) return out;
  for (let i = 0; i < 7 * weeks && out.length < 14; i++) {
    const dt = new Date(y, m - 1, d + i);
    if (days.includes(dt.getDay())) {
      out.push(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`);
    }
  }
  return out;
}
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const WEEKDAY_LABELS = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  hi: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
};

// Same uid always gives the same code, e.g. "MS7K2QPX". No confusing 0/O/1/I.
const REFERRAL_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeReferralCode(uid) {
  let h = 0x811c9dc5;
  for (let i = 0; i < uid.length; i++) {
    h ^= uid.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += REFERRAL_ALPHABET[h & 31];
    h = h >>> 5;
    if (i === 3) h = (h ^ Math.imul(uid.length + 7, 2654435761)) >>> 0;
  }
  return "MS" + code;
}

// Accepts 98765 43210, +91 9876543210, 09876543210 → "9876543210", else null.
function normalizeIndianPhone(raw) {
  let d = (raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

const REFERRAL_TIERS = [
  { min: 3, key: "badgeSaathi", emoji: "🥉" },
  { min: 10, key: "badgeChampion", emoji: "🥈" },
  { min: 25, key: "badgeStar", emoji: "🥇" },
];
const REFERRAL_WINDOW_MS = 3 * 24 * 60 * 60 * 1000; // new accounts can add a code within 3 days
function getReferralBadge(count) {
  let badge = null;
  for (const tier of REFERRAL_TIERS) if (count >= tier.min) badge = tier;
  return badge;
}
const SETTINGS_DOC_ID = "app";

// Only these Google account emails can see the Admin Panel.
// To add or change admins, just edit this list and redeploy.
const ADMIN_EMAILS = ["margshri26@gmail.com"];

const seedVehicles = [
  { owner: "Ramesh", type: "car", from: "Rohini", to: "Connaught Place", mode: "local", seats: 3, time: "Today, 9:00 AM", price: 60 },
  { owner: "Suman Travels", type: "bus", from: "Delhi", to: "Jaipur", mode: "long", seats: 18, time: "Tomorrow, 6:30 AM", price: 450 },
  { owner: "Ankit", type: "bike", from: "Saket", to: "Hauz Khas", mode: "local", seats: 1, time: "Today, 6:15 PM", price: 25 },
];

function formatDateTime(dateStr, timeStr) {
  if (!dateStr || !timeStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);
  const d = new Date(year, month - 1, day, hour, minute);
  const dateLabel = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const timeLabel = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  return `${dateLabel}, ${timeLabel}`;
}

function AdSlot({ clientId, slotId }) {
  const ref = React.useRef(null);
  useEffect(() => {
    if (!clientId || !slotId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded yet — safe to ignore
    }
  }, [clientId, slotId]);

  if (!clientId || !slotId) return null;

  return (
    <div ref={ref} className="my-3 flex justify-center" style={{ maxHeight: 280, maxWidth: "100%", overflow: "hidden" }}>
      <ins
        className="adsbygoogle"
        style={{ display: "inline-block", width: 300, height: 250, maxWidth: "100%" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
      />
    </div>
  );
}

function RouteLine({ compact, stopCount = 0 }) {
  const dots = [];
  for (let i = 1; i <= stopCount; i++) {
    const x = 4 + (192 * i) / (stopCount + 1);
    dots.push(<circle key={i} cx={x} cy="10" r="3" fill={COLORS.night} />);
  }
  return (
    <svg width="100%" height={compact ? 18 : 28} viewBox="0 0 200 20" preserveAspectRatio="none" style={{ display: "block" }}>
      <line x1="4" y1="10" x2="196" y2="10" stroke={COLORS.line} strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
      <circle cx="4" cy="10" r="4" fill={COLORS.amber} />
      {dots}
      <circle cx="196" cy="10" r="4" fill={COLORS.coral} />
    </svg>
  );
}

// Builds a Google Maps directions link (free, no API key). Google Maps itself
// shows live traffic, jams and faster alternate routes when it opens.
function buildRouteUrl(from, to, stops = []) {
  const place = (x) => {
    const v = (x || "").trim();
    return /india/i.test(v) ? v : `${v}, India`;
  };
  if (!from || !to) return null;
  const params = new URLSearchParams({ api: "1", origin: place(from), destination: place(to), travelmode: "driving" });
  const waypoints = (stops || []).map((s) => (typeof s === "string" ? s : s?.name)).filter(Boolean).slice(0, 9);
  if (waypoints.length) params.set("waypoints", waypoints.map(place).join("|"));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

function RouteButton({ from, to, stops, label }) {
  const url = buildRouteUrl(from, to, stops);
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ color: COLORS.night, borderColor: COLORS.line, background: "#F3EFE6" }}
      className="inline-flex items-center gap-1.5 border rounded-lg px-2.5 py-1.5 text-xs font-semibold"
    >
      <Navigation size={12} /> {label}
    </a>
  );
}

// Plain "how it works" + FAQ block shown under the ride lists. Helps first-time users,
// and gives search engines real text even when there are no rides on the page.
function HowItWorksGuide({ title, steps, note, faqTitle, faq }) {
  return (
    <section style={{ borderColor: COLORS.line }} className="mt-10 pt-6 border-t">
      <h2 style={{ color: COLORS.night }} className="text-base font-bold mb-3">{title}</h2>
      <ol className="space-y-2 mb-3">
        {steps.map((step, i) => (
          <li key={i} className="flex items-start gap-3">
            <span style={{ background: COLORS.amber, color: COLORS.night }} className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
            <span style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
      {note && <p style={{ color: COLORS.muted }} className="text-sm leading-relaxed mb-5">{note}</p>}
      <h2 style={{ color: COLORS.night }} className="text-base font-bold mb-2">{faqTitle}</h2>
      <div className="space-y-2">
        {faq.map(([q, a], i) => (
          <details key={i} style={{ borderColor: COLORS.line }} className="bg-white border rounded-xl px-4 py-3">
            <summary style={{ color: COLORS.night }} className="text-sm font-semibold cursor-pointer">{q}</summary>
            <p style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed mt-2">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// ---- Google sign-in that works INSIDE the installed app ----
// In an installed (home-screen) app on Android, Google's normal login page opens in a
// separate Chrome tab, which loses the login state ("missing initial state" error).
// Google's own account picker (One Tap / FedCM) opens as a sheet on top of the app
// instead, so nothing leaves the app. We get a Google ID token and hand it to Firebase.
// Web client ID: Firebase Console → Authentication → Sign-in method → Google →
// "Web SDK configuration" → Web client ID (same as Google Cloud → Credentials → Web client).
const GOOGLE_WEB_CLIENT_ID = "832248851426-r2lcrn091bdv8gr6aqfahmmr468tl5c9.apps.googleusercontent.com";
let gisLoadPromise = null;
function loadGoogleIdentity() {
  if (typeof window !== "undefined" && window.google && window.google.accounts && window.google.accounts.id) return Promise.resolve();
  if (!gisLoadPromise) {
    gisLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        gisLoadPromise = null;
        reject(new Error("gis-load"));
      };
      document.head.appendChild(script);
      setTimeout(() => reject(new Error("gis-timeout")), 8000);
    });
  }
  return gisLoadPromise;
}
// Resolves { status: "ok", idToken } | { status: "cancelled" } | { status: "not_shown" }
function googleOneTap() {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };
    loadGoogleIdentity()
      .then(() => {
        try {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_WEB_CLIENT_ID,
            callback: (resp) => finish(resp && resp.credential ? { status: "ok", idToken: resp.credential } : { status: "not_shown" }),
            auto_select: false,
            cancel_on_tap_outside: true,
            use_fedcm_for_prompt: true,
            context: "signin",
          });
          window.google.accounts.id.prompt((n) => {
            try {
              if (n.isNotDisplayed && n.isNotDisplayed()) {
                return finish({ status: "not_shown", reason: (n.getNotDisplayedReason && n.getNotDisplayedReason()) || "not_displayed" });
              }
              if (n.isSkippedMoment && n.isSkippedMoment()) {
                const reason = n.getSkippedReason ? n.getSkippedReason() : "";
                finish({ status: reason === "user_cancel" || reason === "tap_outside" ? "cancelled" : "not_shown", reason: reason || "skipped" });
              }
            } catch {}
          });
        } catch (e) {
          finish({ status: "not_shown", reason: "init_error" });
        }
      })
      .catch(() => finish({ status: "not_shown", reason: "script_blocked" }));
  });
}

// ---- Direct Google sign-in for the Android home-screen app ----
// Google's page opens in a Chrome tab on top of the app. When Google sends the person back
// to margshri.in/oauth-callback, we read the Google ID token there and log in with it.
// The "state" check is kept in localStorage (shared by the app and Chrome on the phone),
// not sessionStorage, so it survives the switch between the app and the Chrome tab.
// Needs https://margshri.in/oauth-callback in Google Cloud → Credentials → Web client →
// Authorised redirect URIs.
const OAUTH_STATE_KEY = "margshri-oauth-state";
function randomString(len = 32) {
  const bytes = new Uint8Array(len);
  (window.crypto || window.msCrypto).getRandomValues(bytes);
  return Array.from(bytes, (b) => ("0" + b.toString(16)).slice(-2)).join("");
}
function startGoogleOAuthNavigation() {
  const state = randomString(16);
  const nonce = randomString(16);
  try {
    localStorage.setItem(OAUTH_STATE_KEY, JSON.stringify({ state, nonce, at: Date.now() }));
  } catch {}
  const params = new URLSearchParams({
    client_id: GOOGLE_WEB_CLIENT_ID,
    redirect_uri: `${window.location.origin}/oauth-callback`,
    response_type: "id_token",
    scope: "openid email profile",
    nonce,
    state,
    prompt: "select_account",
  });
  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}
// Read the result as soon as the page loads (before the app changes the address bar).
const OAUTH_RETURN = (() => {
  try {
    if (typeof window === "undefined" || window.location.pathname !== "/oauth-callback") return null;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(OAUTH_STATE_KEY) || "null");
      localStorage.removeItem(OAUTH_STATE_KEY);
    } catch {}
    window.history.replaceState(null, "", "/");
    if (hash.get("error")) return { error: hash.get("error") };
    const idToken = hash.get("id_token");
    if (!idToken || !saved || saved.state !== hash.get("state") || Date.now() - saved.at > 15 * 60 * 1000) return { error: "state" };
    return { idToken };
  } catch {
    return { error: "parse" };
  }
})();

function LocationInput({ value, onChange, placeholder }) {
  const [local, setLocal] = useState([]);
  const [online, setOnline] = useState([]);
  const [open, setOpen] = useState(false);
  const timeoutRef = React.useRef(null);
  const reqRef = React.useRef(0);

  // Online fallback (Photon, built for type-ahead), biased to Noida/NCR, India only.
  const searchOnline = (val, localCount) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (val.trim().length < 3 || localCount >= 4) { setOnline([]); return; }
    const id = ++reqRef.current;
    timeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(val)}&limit=8&lang=en&lat=28.58&lon=77.38`);
        const data = await res.json();
        if (id !== reqRef.current) return;
        const seen = new Set();
        const out = [];
        for (const f of data.features || []) {
          const p = f.properties || {};
          if (p.countrycode !== "IN" || !p.name) continue;
          const area = p.district || p.locality || p.city || p.county || p.state || "";
          const city = p.city && p.city !== area ? p.city : "";
          const label = [p.name, area !== p.name ? area : "", city].filter(Boolean).join(", ");
          const k = label.toLowerCase();
          if (seen.has(k)) continue;
          seen.add(k);
          out.push(label);
          if (out.length >= 4) break;
        }
        setOnline(out);
      } catch {
        setOnline([]);
      }
    }, 450);
  };

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);
    const loc = val.trim() ? suggestPlaces(val) : POPULAR_PLACES;
    setLocal(loc);
    setOpen(true);
    searchOnline(val, loc.length);
  };

  const pick = (label) => {
    onChange(label);
    setOpen(false);
    setOnline([]);
  };

  const onFocus = () => {
    setLocal(value && value.trim() ? suggestPlaces(value) : POPULAR_PLACES);
    setOpen(true);
  };

  const onlineOnly = online.filter((o) => !local.some((l) => l.toLowerCase() === o.toLowerCase()));
  const showList = open && (local.length > 0 || onlineOnly.length > 0);

  return (
    <div className="relative">
      <input
        value={value}
        onChange={handleChange}
        onFocus={onFocus}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        autoComplete="off"
        style={{ borderColor: COLORS.line }}
        className="border rounded-lg px-3 py-2 text-sm outline-none w-full"
      />
      {showList && (
        <div style={{ borderColor: COLORS.line }} className="absolute z-20 top-full left-0 right-0 bg-white border rounded-lg mt-1 shadow-lg max-h-60 overflow-y-auto">
          {!(value || "").trim() && (
            <p style={{ color: COLORS.muted }} className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wide">Popular</p>
          )}
          {local.map((label) => {
            const [main, ...rest] = label.split(", ");
            return (
              <button
                key={"l" + label}
                type="button"
                onMouseDown={() => pick(label)}
                style={{ color: COLORS.charcoal, borderColor: COLORS.line }}
                className="flex items-start gap-2 w-full text-left px-3 py-2 border-b last:border-b-0 hover:bg-gray-50"
              >
                <MapPin size={14} color={COLORS.amber} className="shrink-0 mt-0.5" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold truncate">{main}</span>
                  {rest.length > 0 && <span style={{ color: COLORS.muted }} className="block text-[11px] truncate">{rest.join(", ")}</span>}
                </span>
              </button>
            );
          })}
          {onlineOnly.map((label) => (
            <button
              key={"o" + label}
              type="button"
              onMouseDown={() => pick(label)}
              style={{ color: COLORS.charcoal, borderColor: COLORS.line }}
              className="flex items-start gap-2 w-full text-left px-3 py-2 border-b last:border-b-0 hover:bg-gray-50"
            >
              <Search size={13} color={COLORS.muted} className="shrink-0 mt-0.5" />
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Badge({ status, lang = "en" }) {
  const labels = {
    en: { pending: "Pending", accepted: "Accepted", rejected: "Declined", open: "Waiting", matched: "Matched", completed: "Completed", noshow: "No-show", cancelled: "Cancelled" },
    hi: { pending: "लंबित", accepted: "स्वीकृत", rejected: "अस्वीकृत", open: "प्रतीक्षा में", matched: "मैच हुआ", completed: "पूरा हुआ", noshow: "नहीं आया", cancelled: "रद्द" },
  };
  const map = {
    pending: { bg: "#FDF1DE", fg: "#B4700C" },
    accepted: { bg: "#E4F3EF", fg: COLORS.teal },
    rejected: { bg: "#FBE9E7", fg: COLORS.coral },
    open: { bg: "#FDF1DE", fg: "#B4700C" },
    matched: { bg: "#E4F3EF", fg: COLORS.teal },
    completed: { bg: "#E4F3EF", fg: COLORS.teal },
    noshow: { bg: "#FBE9E7", fg: COLORS.coral },
    cancelled: { bg: "#EFEFEF", fg: COLORS.muted },
  };
  const s = map[status];
  const label = (labels[lang] || labels.en)[status] || status;
  return (
    <span style={{ background: s.bg, color: s.fg }} className="text-xs font-semibold px-2.5 py-1 rounded-full tracking-wide uppercase">
      {label}
    </span>
  );
}

function SectionHeading({ icon: Icon, children, size = "lg" }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div style={{ background: COLORS.night }} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
        <Icon size={14} color="white" />
      </div>
      <h2 style={{ color: COLORS.night, letterSpacing: "-0.01em" }} className={size === "lg" ? "text-lg font-bold" : "text-sm font-bold"}>
        {children}
      </h2>
    </div>
  );
}

function StarRating({ value, onChange, size = 20 }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)}>
          <Star size={size} fill={n <= value ? COLORS.amber : "none"} color={n <= value ? COLORS.amber : COLORS.line} />
        </button>
      ))}
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error("Margshri crashed:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ background: COLORS.sand, minHeight: "100dvh", fontFamily: "ui-sans-serif, system-ui" }} className="w-full flex items-center justify-center p-6">
          <div className="text-center max-w-sm">
            <div style={{ background: COLORS.coral }} className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <X size={26} color="white" />
            </div>
            <p style={{ color: COLORS.night }} className="text-lg font-bold mb-2">Kuch galat ho gaya</p>
            <p style={{ color: COLORS.muted }} className="text-sm mb-5">Something went wrong. Please reload the page.</p>
            <button
              onClick={() => window.location.reload()}
              style={{ background: COLORS.night, color: "white" }}
              className="rounded-lg px-5 py-2.5 text-sm font-bold shadow-md"
            >
              Reload / रीलोड करें
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function MargshriApp() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [vehiclesFromServer, setVehiclesFromServer] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const errorTimerRef = React.useRef(null);
  const showError = (msg) => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    setErrorMsg(msg);
    errorTimerRef.current = setTimeout(() => setErrorMsg(""), 5000);
  };
  const [successMsg, setSuccessMsg] = useState("");
  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  // Each main screen has its own address, so the phone's Back button works like a
  // real app (Back from "Find a ride" goes Home instead of closing the installed app).
  const pathToScreen = { "/privacy": "privacy", "/terms": "terms", "/ride": "rider", "/drive": "owner", "/admin": "admin" };
  const screenToPath = { privacy: "/privacy", terms: "/terms", rider: "/ride", owner: "/drive", admin: "/admin" };
  const overlayOpenRef = React.useRef(false); // a popup/menu is open and owns one Back press
  const skipPopRef = React.useRef(false); // ignore the popstate we cause ourselves
  // A shared ride link looks like margshri.in/ride?v=<vehicle id>
  const [sharedVehicleId, setSharedVehicleId] = useState(() => {
    try { return new URLSearchParams(window.location.search).get("v") || null; } catch { return null; }
  });
  const [screen, setScreen] = useState(() => pathToScreen[window.location.pathname] || (sharedVehicleId ? "rider" : "landing"));
  const [showSidebar, setShowSidebar] = useState(false);

  // Keep the browser URL in sync so /privacy and /terms are real, directly-linkable,
  // shareable pages (required for things like Play Store's Privacy Policy URL field).
  useEffect(() => {
    const targetPath = screenToPath[screen] || "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
  }, [screen]);

  // Support the browser's back/forward buttons for these pages
  useEffect(() => {
    const onPopState = () => {
      if (skipPopRef.current) {
        skipPopRef.current = false;
        return;
      }
      // Back while a popup or the menu is open → just close it, stay on this screen.
      if (overlayOpenRef.current) {
        overlayOpenRef.current = false;
        setShowSidebar(false);
        setActiveChat(null);
        setShowReferralPoster(false);
        setShowShareModal(false);
        setShowFilterModal(false);
        setOfferFor(null);
        setActiveReview(null);
        setViewingReviewsFor(null);
        setShowFeedbackModal(false);
        setShowPhoneModal(false);
        setActiveReport(null);
        setShowIOSHint(false);
        setShowInstallHelp(false);
        setShowLoginModal(false);
        setShowSafetyModal(false);
        return;
      }
      setScreen(pathToScreen[window.location.pathname] || "landing");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // SEO: give every screen its own title, description and canonical address, so Google
  // treats /ride, /drive, /privacy and /terms as separate pages (not copies of Home).
  useEffect(() => {
    const SITE = "https://margshri.in";
    const meta = {
      landing: {
        title: "Margshri (Margshree) — Carpool & Bike Pooling App | Noida, Greater Noida, Delhi NCR",
        desc: "Margshri (Margshree) is a free carpool and bike pooling app for Noida, Greater Noida and Delhi NCR. Post your route or book a seat and split the fuel cost. No commission.",
      },
      rider: {
        title: "Ride dhoondho — carpool & seat booking | Margshri",
        desc: "Apne raste ki bike, car ya bus ride dhoondho aur seat book karo. Petrol-toll ka kharcha baanto. Local aur long-distance carpool, free, no commission.",
      },
      owner: {
        title: "Gaadi post karo — khaali seat share karo | Margshri",
        desc: "Bike, car ya bus ki khaali seat Margshri par post karo. Usi raste ke log request bhejenge aur petrol-toll ka kharcha baant jaayega. Free, no commission.",
      },
      privacy: { title: "Privacy Policy | Margshri", desc: "Margshri aapki jaankari kaise rakhta aur istemaal karta hai — privacy policy." },
      terms: { title: "Terms of Service | Margshri", desc: "Margshri vehicle-pool sharing app ke istemaal ki sharten (Terms of Service)." },
      admin: { title: "Admin | Margshri", desc: "" },
    };
    const m = meta[screen] || meta.landing;
    const path = screenToPath[screen] || "/";
    try {
      document.title = m.title;
      const setMeta = (selector, attr, key, value) => {
        let el = document.head.querySelector(selector);
        if (!el) {
          el = document.createElement("meta");
          el.setAttribute(attr, key);
          document.head.appendChild(el);
        }
        el.setAttribute("content", value);
      };
      if (m.desc) {
        setMeta('meta[name="description"]', "name", "description", m.desc);
        setMeta('meta[property="og:description"]', "property", "og:description", m.desc);
      }
      setMeta('meta[property="og:title"]', "property", "og:title", m.title);
      setMeta('meta[property="og:url"]', "property", "og:url", SITE + path);
      let link = document.head.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", SITE + path);
      // Keep the admin panel out of Google.
      setMeta('meta[name="robots"]', "name", "robots", screen === "admin" ? "noindex, nofollow" : "index, follow");
    } catch {}
  }, [screen]);

  // Clear any lingering error banner whenever the person navigates to a different screen
  useEffect(() => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    setErrorMsg("");
    setShowSidebar(false);
  }, [screen]);
  const [authLoading, setAuthLoading] = useState(true);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIOSHint, setShowIOSHint] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [oneTapReason, setOneTapReason] = useState("");
  const [installTab, setInstallTab] = useState(() => {
    if (typeof navigator === "undefined") return "android";
    const ua = navigator.userAgent || "";
    if (/iphone|ipad|ipod/i.test(ua)) return "iphone";
    if (/android/i.test(ua)) return "android";
    return "laptop";
  });

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    setIsStandalone(!!standalone);
    setIsIOS(/iphone|ipad|ipod/i.test(window.navigator.userAgent));

    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setInstallPrompt(null));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallClick = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else if (isIOS) {
      setShowIOSHint(true);
    }
  };
  const [user, setUser] = useState(null);
  const name = user?.displayName || user?.email || ""; // re-read on every render (setNameTick forces one after a name change)
  const [myPhone, setMyPhone] = useState("");
  const [safetyAcknowledged, setSafetyAcknowledged] = useState(true);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [lang, setLang] = useState(() => localStorage.getItem("marghee-lang") || "en");
  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  const toggleLang = () => {
    const next = lang === "en" ? "hi" : "en";
    setLang(next);
    localStorage.setItem("marghee-lang", next);
  };
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [vehiclesRaw, setVehicles] = useState([]);
  const [requests, setRequests] = useState([]);
  const [requestsLoaded, setRequestsLoaded] = useState(false);
  // Seats left = seats offered − seats in accepted/completed bookings. Counting the
  // bookings means a rider's Instant Booking (or cancel) is reflected immediately, even
  // though only the owner is allowed to edit the vehicle record itself. Visitors who are
  // not logged in can't read bookings, so for them we fall back to the saved number.
  const vehicles = React.useMemo(() => {
    if (!user || !requestsLoaded) return vehiclesRaw;
    const booked = {};
    requests.forEach((r) => {
      if (r.status === "accepted" || r.status === "completed") {
        booked[r.vehicleId] = (booked[r.vehicleId] || 0) + (Number(r.seats) || 1);
      }
    });
    return vehiclesRaw.map((v) => {
      const total = Number(v.totalSeats) || 0;
      if (!total) return v;
      return { ...v, seats: Math.max(total - (booked[v.id] || 0), 0) };
    });
  }, [vehiclesRaw, requests, user, requestsLoaded]);
  const [riderPosts, setRiderPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [appFeedback, setAppFeedback] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [appSettings, setAppSettings] = useState({});
  const [settingsDraft, setSettingsDraft] = useState(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [allProfiles, setAllProfiles] = useState({});
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [myReferralCode, setMyReferralCode] = useState("");
  const [myReferredBy, setMyReferredBy] = useState("");
  const [userCreatedAt, setUserCreatedAt] = useState(null);
  const [referrals, setReferrals] = useState([]);
  const [referralCodes, setReferralCodes] = useState({});
  const [onbPhone, setOnbPhone] = useState("");
  const [onbRef, setOnbRef] = useState("");
  const [onbError, setOnbError] = useState("");
  const [onbSaving, setOnbSaving] = useState(false);
  const [onbName, setOnbName] = useState("");
  const [onbAgree, setOnbAgree] = useState(false);
  const [onbShowRules, setOnbShowRules] = useState(false);
  const [onbShowRef, setOnbShowRef] = useState(false);
  const [nameTick, setNameTick] = useState(0); // re-render after the display name is saved
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginStage, setLoginStage] = useState("choose"); // choose | sending | sent | confirm | finishing
  const [loginErr, setLoginErr] = useState("");
  const [inappCopied, setInappCopied] = useState(false);
  // True while we are coming back from Google after a redirect login (shows a friendly loader).
  const [loginBusy, setLoginBusy] = useState(() => {
    try {
      const at = Number(localStorage.getItem("margshri-login-pending") || 0);
      return at > 0 && Date.now() - at < 2 * 60 * 1000;
    } catch {
      return false;
    }
  });
  const [showReferralPoster, setShowReferralPoster] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const SHARE_URL = "https://margshri.in";

  // Phones (and the Android app) open the native share sheet with WhatsApp etc.
  // Laptops, or if the native sheet is unavailable, get our own share options.
  const shareLink = myReferralCode ? `${SHARE_URL}/?ref=${myReferralCode}` : SHARE_URL;
  // Message stays clean (no code in the text); the link itself carries the code
  // so the friend is still credited automatically.
  const shareText = t("shareMessage");

  const shareApp = async () => {
    setShowSidebar(false);
    const text = shareText;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Margshri", text, url: shareLink });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return; // person closed the sheet
      }
    }
    setShareCopied(false);
    setShowShareModal(true);
  };

  // Share ONE ride (WhatsApp etc.). The link opens that ride on top of the list.
  const rideShareLink = (v) => `${SHARE_URL}/ride?v=${v.id}${myReferralCode ? `&ref=${myReferralCode}` : ""}`;
  const rideWhenText = (v) => {
    if (!v.timestamp) return v.time || "";
    const d = new Date(v.timestamp);
    const locale = lang === "hi" ? "hi-IN" : "en-IN";
    return `${d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}, ${d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}`;
  };
  const shareRide = async (v) => {
    const link = rideShareLink(v);
    const lines = [
      `🚗 ${v.from} → ${v.to}`,
      `📅 ${rideWhenText(v)}`,
      `💺 ${t("shareRideSeats").replace("{n}", Math.max(0, Number(v.seats) || 0))} · ₹${v.price}${t("perSeatShort")}`,
      `${t("shareRideCta")}: ${link}`,
      `— ${t("shareRideFooter")}`,
    ];
    const text = lines.join("\n");
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const copyShareLink = async () => {
    const full = `${shareText} ${shareLink}`;
    try {
      await navigator.clipboard.writeText(full);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = full;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      document.body.removeChild(ta);
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };
  const [feedbackText, setFeedbackText] = useState("");
  const [adminTab, setAdminTab] = useState("overview");
  const [leads, setLeads] = useState([]);
  const [leadMeta, setLeadMeta] = useState(null);
  const [leadFilter, setLeadFilter] = useState("todo");
  const [leadBusy, setLeadBusy] = useState("");
  const [leadInfo, setLeadInfo] = useState("");
  const [activeReport, setActiveReport] = useState(null); // { requestId, aboutName }
  const [reportText, setReportText] = useState("");
  const [blockEmailInput, setBlockEmailInput] = useState("");
  const [blockReasonInput, setBlockReasonInput] = useState("");
  const [resolutionDrafts, setResolutionDrafts] = useState({});
  const [activeChat, setActiveChat] = useState(null); // { requestId, otherName }
  const [messageText, setMessageText] = useState("");
  const [chatSeen, setChatSeen] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("marghee-chat-seen") || "{}");
    } catch {
      return {};
    }
  });
  const [activeReview, setActiveReview] = useState(null); // { requestId, revieweeName }
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [viewingReviewsFor, setViewingReviewsFor] = useState(null);
  const [mode, setMode] = useState("local");

  const [search, setSearch] = useState({ from: "", to: "", type: "car" });
  const [sortBy, setSortBy] = useState("time");
  const [rideDay, setRideDay] = useState("all"); // all | today | tomorrow | YYYY-MM-DD
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [timeOfDayFilter, setTimeOfDayFilter] = useState(null);
  const [riderTab, setRiderTab] = useState(null); // null = pick the first non-empty tab
  const [ownerTab, setOwnerTab] = useState(null);
  const [postTab, setPostTab] = useState(null);
  const [vehTab, setVehTab] = useState(null);
  const [rErrors, setRErrors] = useState({});
  const [filterTags, setFilterTags] = useState({ womenOnly: false, nonSmoker: false, ac: false, luggage: false });
  const [vErrors, setVErrors] = useState({});
  const [repeat, setRepeat] = useState({ on: false, days: [1, 2, 3, 4, 5], weeks: 1 });
  const [vform, setVform] = useState({ type: "car", from: "", to: "", seats: "", date: "", clock: "", price: "", duration: "", vehicleName: "", vehicleNumber: "", instantBooking: false, tags: { womenOnly: false, nonSmoker: false, ac: false, luggage: false }, routeType: "direct", stops: [] });
  const [rform, setRform] = useState({ from: "", to: "", date: "", clock: "", seatsNeeded: 1, budget: "" });
  const [ownerFilter, setOwnerFilter] = useState({ from: "", to: "", day: "all" });
  const [offerFor, setOfferFor] = useState(null); // rider post the owner is offering a ride on
  const [offerPriceInput, setOfferPriceInput] = useState("");
  const [offerError, setOfferError] = useState("");
  const [seatCounts, setSeatCounts] = useState({});
  const [destSelections, setDestSelections] = useState({});
  const [offerPrices, setOfferPrices] = useState({});

  const getSelectedDest = (v) => {
    if (destSelections[v.id]) return destSelections[v.id];
    // Auto-pick a matching intermediate stop if the rider searched for it specifically
    if (v.stops && v.stops.length > 0 && search.to) {
      const toLvl = matchLevel(search.to, v.to);
      if (toLvl < 2) {
        const best = v.stops
          .map((st) => [st, matchLevel(search.to, st && st.name)])
          .filter((x) => x[1] > toLvl)
          .sort((a, b) => b[1] - a[1])[0];
        if (best) return { name: best[0].name, price: best[0].price };
      }
    }
    return { name: v.to, price: v.price };
  };

  const getOfferPrice = (v) => {
    const listed = getSelectedDest(v).price;
    return offerPrices[v.id] !== undefined ? offerPrices[v.id] : listed;
  };

  const getSeatCount = (vehicleId, max) => Math.min(seatCounts[vehicleId] || 1, max);
  const adjustSeats = (vehicleId, delta, max) => {
    setSeatCounts((prev) => {
      const current = prev[vehicleId] || 1;
      const next = Math.min(Math.max(current + delta, 1), max);
      return { ...prev, [vehicleId]: next };
    });
  };

  const addStop = () => setVform((prev) => ({ ...prev, stops: [...prev.stops, { name: "", price: "" }] }));
  const updateStop = (idx, field, value) =>
    setVform((prev) => ({ ...prev, stops: prev.stops.map((s, i) => (i === idx ? { ...s, [field]: value } : s)) }));
  const removeStop = (idx) => setVform((prev) => ({ ...prev, stops: prev.stops.filter((_, i) => i !== idx) }));

  const seededRef = React.useRef(false);

  // Real login state from Firebase Auth — persists automatically across visits.
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) {
        try {
          const ref = doc(db, USERS_COLLECTION, u.uid);
          const snap = await getDoc(ref);
          const data = {
            name: u.displayName || u.email || "User",
            email: u.email || null,
            photoURL: u.photoURL || null,
            lastLogin: Date.now(),
          };
          if (!snap.exists()) {
            data.createdAt = Date.now();
            // Once per account on this phone, with a fixed ID so Meta never counts it twice.
            let sent = false;
            try { sent = localStorage.getItem("mg_reg_" + u.uid) === "1"; } catch {}
            if (!sent) {
              metaTrack("CompleteRegistration", { content_name: "google_login" }, false, "reg_" + u.uid);
              try { localStorage.setItem("mg_reg_" + u.uid, "1"); } catch {}
            }
          }
          setUserCreatedAt(snap.exists() ? snap.data().createdAt || 0 : data.createdAt);
          await setDoc(ref, data, { merge: true });
        } catch {
          // non-critical — never block login on this
        }
        setUserDocReady(u.uid);
      } else {
        setUserDocReady("");
      }
    });
    return unsub;
  }, []);

  // Load this person's saved phone number + safety acknowledgment once they're logged in
  useEffect(() => {
    setProfileLoaded(false);
    if (!user) {
      setMyPhone("");
      setSafetyAcknowledged(true);
      setMyReferralCode("");
      setMyReferredBy("");
      return;
    }
    const unsub = onSnapshot(doc(db, PROFILES_COLLECTION, user.uid), (snap) => {
      const data = snap.exists() ? snap.data() : {};
      setMyPhone(data.phone || "");
      setSafetyAcknowledged(!!data.safetyAcknowledged);
      setMyReferralCode(data.referralCode || "");
      setMyReferredBy(data.referredBy || "");
      setProfileLoaded(true);
    });
    return unsub;
  }, [user]);

  const acknowledgeSafety = () => {
    if (!user) return;
    setSafetyAcknowledged(true);
    setDoc(doc(db, PROFILES_COLLECTION, user.uid), { safetyAcknowledged: true }, { merge: true }).catch(() => {});
  };

  const savePhone = () => {
    if (!user || !phoneInput.trim()) return;
    const phone = normalizeIndianPhone(phoneInput);
    if (!phone) {
      showError(t("onbPhoneError"));
      return;
    }
    setMyPhone(phone);
    setDoc(doc(db, PROFILES_COLLECTION, user.uid), { phone }, { merge: true }).catch(() => {
      showError(t("errPhoneSave"));
    });
    setShowPhoneModal(false);
    setPhoneInput("");
  };

  // Give every logged-in person their own referral code (once).
  useEffect(() => {
    if (!user || !profileLoaded || myReferralCode || !myPhone || !(user.displayName || "").trim()) return;
    const firstName = (user.displayName || "").split(" ")[0] || "Margshri user";
    (async () => {
      try {
        // Rare clash with someone else's code → try a variant.
        for (let attempt = 0; attempt < 5; attempt++) {
          const code = makeReferralCode(attempt === 0 ? user.uid : `${user.uid}#${attempt}`);
          const existing = await getDoc(doc(db, REFERRAL_CODES_COLLECTION, code));
          if (existing.exists() && existing.data().uid !== user.uid) continue;
          await setDoc(doc(db, REFERRAL_CODES_COLLECTION, code), { uid: user.uid, name: firstName, createdAt: Date.now() });
          await setDoc(doc(db, PROFILES_COLLECTION, user.uid), { referralCode: code }, { merge: true });
          return;
        }
      } catch {}
    })();
  }, [user, profileLoaded, myReferralCode]);

  // Referral codes (public, for names on the leaderboard) and referrals (login only).
  useEffect(() => {
    const wantCodes = showReferralPoster || !!(user && ADMIN_EMAILS.includes(user.email));
    const unsubCodes = !wantCodes ? () => {} : onSnapshot(
      collection(db, REFERRAL_CODES_COLLECTION),
      (snap) => {
        const map = {};
        snap.docs.forEach((d) => (map[d.id] = d.data()));
        setReferralCodes(map);
      },
      () => {}
    );
    let unsubRefs = () => {};
    if (user) {
      unsubRefs = onSnapshot(
        collection(db, REFERRALS_COLLECTION),
        (snap) => setReferrals(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      );
    } else {
      setReferrals([]);
    }
    return () => {
      unsubCodes();
      unsubRefs();
    };
  }, [user?.uid, showReferralPoster]);

  // Remember a ?ref=CODE from a shared link until the person signs up.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = (params.get("ref") || "").trim().toUpperCase();
      if (ref) {
        localStorage.setItem("margshri-ref", ref);
        params.delete("ref");
        const q = params.toString();
        window.history.replaceState(null, "", window.location.pathname + (q ? `?${q}` : "") + window.location.hash);
      }
    } catch {}
  }, []);

  const needsName = !!user && !(user.displayName || "").trim();
  const needsOnboarding = !!user && profileLoaded && (!myPhone || needsName);
  const canAddReferral = !myReferredBy && !!userCreatedAt && Date.now() - userCreatedAt < REFERRAL_WINDOW_MS;

  useEffect(() => {
    if (!needsOnboarding) return;
    try {
      const savedRef = localStorage.getItem("margshri-ref") || "";
      setOnbRef(savedRef);
      setOnbShowRef(!!savedRef);
    } catch {}
    setOnbError("");
  }, [needsOnboarding]);

  const saveOnboarding = async () => {
    if (!user || onbSaving) return;
    const newName = onbName.trim().replace(/\s+/g, " ");
    if (needsName && newName.length < 2) {
      setOnbError(t("onbNameError"));
      return;
    }
    const phone = myPhone || normalizeIndianPhone(onbPhone);
    if (!phone) {
      setOnbError(t("onbPhoneError"));
      return;
    }
    if (needsName) {
      try {
        await updateProfile(user, { displayName: newName });
        setNameTick((n) => n + 1);
        setDoc(doc(db, USERS_COLLECTION, user.uid), { name: newName }, { merge: true }).catch(() => {});
      } catch {
        setOnbError("Naam save nahi hua, dubara try karo.");
        return;
      }
    }
    const code = onbRef.trim().toUpperCase();
    let referredBy = null;
    setOnbSaving(true);
    setOnbError("");
    if (code && canAddReferral) {
      if (code === myReferralCode) {
        setOnbError(t("onbRefSelf"));
        setOnbSaving(false);
        return;
      }
      try {
        const codeSnap = await getDoc(doc(db, REFERRAL_CODES_COLLECTION, code));
        if (!codeSnap.exists()) {
          setOnbError(t("onbRefInvalid"));
          setOnbSaving(false);
          return;
        }
        if (codeSnap.data().uid === user.uid) {
          setOnbError(t("onbRefSelf"));
          setOnbSaving(false);
          return;
        }
        await setDoc(doc(db, REFERRALS_COLLECTION, user.uid), {
          referrerCode: code,
          referrerUid: codeSnap.data().uid,
          newUserId: user.uid,
          newUserName: user.displayName || "",
          createdAt: Date.now(),
        });
        referredBy = code;
      } catch {
        // Referral couldn't be recorded (e.g. old account). Never block signup for it.
      }
    }
    try {
      const profileUpdate = { phone, safetyAcknowledged: true };
      if (referredBy) profileUpdate.referredBy = referredBy;
      await setDoc(doc(db, PROFILES_COLLECTION, user.uid), profileUpdate, { merge: true });
      setMyPhone(phone);
      setSafetyAcknowledged(true);
      try { localStorage.removeItem("margshri-ref"); } catch {}
    } catch {
      setOnbError("Phone number save nahi hua, dubara try karo.");
    }
    setOnbSaving(false);
  };

  // Referral stats
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const myReferralCount = myReferralCode ? referrals.filter((r) => r.referrerCode === myReferralCode).length : 0;
  const myBadge = getReferralBadge(myReferralCount);
  const nextTier = REFERRAL_TIERS.find((tier) => myReferralCount < tier.min) || null;
  const buildBoard = (sinceMs) => {
    const counts = {};
    referrals.forEach((r) => {
      if (sinceMs && (r.createdAt || 0) < sinceMs) return;
      counts[r.referrerCode] = (counts[r.referrerCode] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([code, count]) => ({ code, count, name: referralCodes[code]?.name || "—", uid: referralCodes[code]?.uid }))
      .sort((a, b) => b.count - a.count);
  };

  // Referral poster pops up by itself (max once every 5 days) after signup is complete.
  // Any time in between, it can be opened from the menu.
  useEffect(() => {
    if (!user || !profileLoaded || !myPhone || !myReferralCode || screen === "admin") return;
    if (userCreatedAt && Date.now() - userCreatedAt < 24 * 60 * 60 * 1000) return; // not on signup day
    let last = 0;
    try { last = Number(localStorage.getItem("margshri-ref-poster-at") || 0); } catch {}
    if (Date.now() - last < 5 * 24 * 60 * 60 * 1000) return;
    const timer = setTimeout(() => {
      setShowReferralPoster(true);
      try { localStorage.setItem("margshri-ref-poster-at", String(Date.now())); } catch {}
    }, 2500);
    return () => clearTimeout(timer);
  }, [user, profileLoaded, myPhone, myReferralCode, screen]);

  const copyReferralCode = async () => {
    try { await navigator.clipboard.writeText(myReferralCode); } catch {}
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };
  // ---- Invite card: a personal image (1080x1350) the person shares on WhatsApp /
  // Status. The message is about helping people on their route, not about prizes.
  const [inviteCardUrl, setInviteCardUrl] = useState("");
  const inviteCardBlobRef = React.useRef(null);
  const [cardSharing, setCardSharing] = useState(false);
  const inviteFirstName = (() => {
    const n = (user?.displayName || "").trim();
    return n ? n.split(/\s+/)[0].slice(0, 18) : "";
  })();
  const drawInviteCard = () =>
    new Promise((resolve) => {
      const W = 1080, H = 1350;
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const g = c.getContext("2d");
      const hi = lang === "hi";
      const F = (w, px) => `${w} ${px}px "Noto Sans Devanagari", "Noto Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
      const wrap = (text, x, y, maxW, lh, maxLines = 6) => {
        const words = String(text).split(" ");
        let line = "", lines = 0;
        for (let i = 0; i < words.length; i++) {
          const test = line ? line + " " + words[i] : words[i];
          if (g.measureText(test).width > maxW && line) {
            g.fillText(line, x, y); y += lh; lines++; line = words[i];
            if (lines >= maxLines) return y;
          } else line = test;
        }
        if (line) { g.fillText(line, x, y); y += lh; }
        return y;
      };
      const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      const pin = (x, y, s, fill, dot) => {
        g.fillStyle = fill; g.beginPath();
        g.arc(x, y - s * 0.55, s * 0.5, Math.PI * 0.85, Math.PI * 0.15, false);
        g.lineTo(x, y + s * 0.25); g.closePath(); g.fill();
        g.fillStyle = dot; g.beginPath(); g.arc(x, y - s * 0.55, s * 0.2, 0, Math.PI * 2); g.fill();
      };

      // background
      g.fillStyle = COLORS.sand; g.fillRect(0, 0, W, H);
      // top band
      g.fillStyle = COLORS.night; g.fillRect(0, 0, W, 470);
      // the road across the band, with people waiting along it
      g.save();
      g.lineCap = "round";
      g.strokeStyle = "rgba(255,255,255,0.10)"; g.lineWidth = 92;
      g.beginPath(); g.moveTo(-40, 430); g.bezierCurveTo(300, 250, 640, 470, 1120, 250); g.stroke();
      g.strokeStyle = COLORS.amber; g.lineWidth = 6; g.setLineDash([26, 22]);
      g.beginPath(); g.moveTo(-40, 430); g.bezierCurveTo(300, 250, 640, 470, 1120, 250); g.stroke();
      g.restore();
      [[190, 336], [540, 360], [880, 300]].forEach(([x, y], i) => pin(x, y - 40, 62, i === 1 ? COLORS.amber : "white", COLORS.night));
      // logo + name
      rr(72, 64, 88, 88, 22); g.fillStyle = COLORS.amber; g.fill();
      pin(116, 128, 52, COLORS.night, COLORS.amber);
      g.fillStyle = "white"; g.font = F(800, 60); g.textBaseline = "alphabetic";
      g.fillText("Margshri", 184, 122);
      g.fillStyle = COLORS.amber; g.font = F(600, 30);
      g.fillText(hi ? "एक रास्ता, सब साथ" : "Ek raasta, sab saath", 186, 160);

      // headline + the need + three points, sized to fit above the invite box
      const lineCount = (text, maxW) => {
        const words = String(text).split(" ");
        let line = "", n = 1;
        for (const w of words) {
          const test = line ? line + " " + w : w;
          if (g.measureText(test).width > maxW && line) { n++; line = w; } else line = test;
        }
        return n;
      };
      const head = hi ? "मेरे रास्ते पर कोई अकेला या महँगे में न जाए" : "On my route, no one should travel alone or pay too much";
      const need = hi
        ? "रोज़ बहुत लोग नोएडा, ग्रेटर नोएडा वेस्ट और गाज़ियाबाद में अकेले या महँगी कैब से सफ़र करते हैं। इसलिए मैं Margshri पर हूँ, ताकि गाड़ी की खाली सीट रास्ते के लोगों के काम आए।"
        : "Many people in Noida, Greater Noida West and Ghaziabad travel alone or pay for costly cabs. I'm on Margshri so the empty seats on my route help people going the same way.";
      const pts = hi
        ? ["मुफ़्त, कोई कमीशन नहीं", "सिर्फ़ पेट्रोल-टोल का खर्च बाँटें", "बाइक, कार और बस, एक ही जगह"]
        : ["Free, no commission", "Just share the fuel and toll cost", "Bike, car and bus in one place"];
      // shrink until headline (max 2 lines) + text (max 4 lines) + 3 points fit between y=520 and y=985
      let hs = 64, ns = 34;
      const ROW = 56;
      const blockEnd = () => {
        g.font = F(800, hs); const hl = lineCount(head, 936);
        g.font = F(400, ns); const nl = lineCount(need, 936);
        return { hl, nl, end: 520 + hl * hs * 1.2 + 28 + nl * ns * 1.45 + 14 + 3 * ROW };
      };
      for (let i = 0; i < 40; i++) {
        const m = blockEnd();
        if (m.hl <= 2 && m.nl <= 4 && m.end <= 985) break;
        if (hs > 46) hs -= 2;
        if (ns > 27) ns -= 1;
      }
      let y = 520;
      g.fillStyle = COLORS.night; g.font = F(800, hs);
      wrap(head, 72, y + hs, 936, hs * 1.2, 2);
      g.font = F(800, hs); y += lineCount(head, 936) * hs * 1.2 + 28;
      g.fillStyle = COLORS.charcoal; g.font = F(400, ns);
      wrap(need, 72, y + ns, 936, ns * 1.45, 4);
      g.font = F(400, ns); y += lineCount(need, 936) * ns * 1.45 + 14;
      const gap = Math.max(0, Math.min(14, (985 - y - 3 * ROW) / 3));
      pts.forEach((p) => {
        const by0 = y + 38;
        g.fillStyle = COLORS.teal; g.beginPath(); g.arc(92, by0 - 11, 18, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "white"; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
        g.beginPath(); g.moveTo(83, by0 - 11); g.lineTo(90, by0 - 4); g.lineTo(102, by0 - 19); g.stroke();
        g.fillStyle = COLORS.night; g.font = F(600, 32); g.fillText(p, 126, by0);
        y += ROW + gap;
      });

      // invite box (fixed place)
      const bx = 72, bw = 936, bh = 180, by = 1010;
      rr(bx, by, bw, bh, 28); g.fillStyle = "white"; g.fill();
      g.save(); g.setLineDash([16, 12]); g.strokeStyle = COLORS.amber; g.lineWidth = 4; rr(bx, by, bw, bh, 28); g.stroke(); g.restore();
      g.fillStyle = COLORS.muted; g.font = F(600, 30);
      g.fillText(hi ? "आप भी जुड़िए, मुफ़्त है" : "Join free", bx + 40, by + 56);
      g.fillStyle = COLORS.night; g.font = F(800, 64);
      g.fillText("margshri.in", bx + 40, by + 132);
      if (myReferralCode) {
        g.textAlign = "right";
        g.fillStyle = COLORS.muted; g.font = F(600, 26);
        g.fillText(hi ? "मेरा कोड" : "My code", bx + bw - 40, by + 76);
        g.fillStyle = COLORS.night; g.font = `800 44px ui-monospace, "Roboto Mono", monospace`;
        g.fillText(myReferralCode, bx + bw - 40, by + 130);
        g.textAlign = "left";
      }

      // signature
      const sigY = H - 70;
      g.fillStyle = COLORS.night; g.font = F(700, 34);
      const who = inviteFirstName ? "— " + inviteFirstName : "";
      g.fillText(who, 72, sigY);
      if (myBadge) {
        const label = t(myBadge.key);
        const x0 = 72 + (who ? g.measureText(who + "  ").width : 0);
        g.font = F(700, 26);
        const w = g.measureText(label).width + 36;
        rr(x0, sigY - 36, w, 48, 24); g.fillStyle = "#FDF1DE"; g.fill();
        g.fillStyle = "#8A5A08"; g.fillText(label, x0 + 18, sigY - 3);
      }
      g.textAlign = "right"; g.fillStyle = COLORS.muted; g.font = F(500, 26);
      g.fillText(hi ? "कारपूल, शेयरिंग नहीं कमाई" : "Carpool: sharing, not earning", W - 72, sigY);
      g.textAlign = "left";

      c.toBlob((b) => resolve(b), "image/png");
    });
  useEffect(() => {
    if (!showReferralPoster || !myReferralCode) return;
    let url = "", alive = true;
    const run = () =>
      drawInviteCard().then((b) => {
        if (!alive || !b) return;
        inviteCardBlobRef.current = b;
        url = URL.createObjectURL(b);
        setInviteCardUrl(url);
      });
    // wait for fonts so Hindi text draws with the right font
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(run).catch(run);
    return () => { alive = false; if (url) URL.revokeObjectURL(url); setInviteCardUrl(""); };
  }, [showReferralPoster, myReferralCode, lang, myBadge?.key, inviteFirstName]);
  const shareInviteCard = async () => {
    const blob = inviteCardBlobRef.current || (await drawInviteCard());
    const text = `${t("refCardShareText")} ${shareLink}`;
    setCardSharing(true);
    try {
      const file = blob ? new File([blob], "margshri-invite.png", { type: "image/png" }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text });
          metaTrack("Share", { content_name: "invite_card" }, true);
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      // Laptops / old phones: save the image, then share the link the usual way.
      if (blob) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "margshri-invite.png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
      shareApp();
    } finally {
      setCardSharing(false);
    }
  };

  // Speed: the Home page needs none of this data, so the big live listeners start
  // a moment after Home has appeared (or immediately when another screen is opened).
  const [dataWanted, setDataWanted] = useState(() => screen !== "landing");
  useEffect(() => {
    if (dataWanted) return;
    if (screen !== "landing") {
      setDataWanted(true);
      return;
    }
    const timer = setTimeout(() => setDataWanted(true), 2500);
    return () => clearTimeout(timer);
  }, [screen, dataWanted]);

  // App settings (announcement banner, ads) are tiny and needed on Home → load right away.
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID),
      (snap) => setAppSettings(snap.exists() ? snap.data() : {}),
      () => {}
    );
    return unsubSettings;
  }, []);

  // ---- Live data, kept small so the app stays inside Firebase's free daily read limit ----
  // Everyone: rides from the last 24 hours onward, open rider requests, reviews, blocks.
  // Logged in: also their own rides (all), their bookings + bookings on their rides, their chats.
  // Admin: everything (needed for the admin panel).
  const isAdminNow = !!(user && ADMIN_EMAILS.includes(user.email));
  const pubVehRef = React.useRef([]);
  const myVehRef = React.useRef([]);
  const [myOwnVehKey, setMyOwnVehKey] = useState("");
  const mergeVehicles = () => {
    const m = new Map();
    [...pubVehRef.current, ...myVehRef.current].forEach((v) => m.set(v.id, v));
    setVehicles([...m.values()]);
  };
  useEffect(() => {
    if (!dataWanted) return;
    const loaderTimer = setTimeout(() => setDataLoaded(true), 8000);
    const vq = isAdminNow
      ? collection(db, VEHICLES_COLLECTION)
      : query(collection(db, VEHICLES_COLLECTION), where("timestamp", ">=", Date.now() - 24 * 60 * 60 * 1000));
    const unsubVehicles = onSnapshot(
      vq,
      { includeMetadataChanges: true }, // also tells us when the server has answered
      (snap) => {
        pubVehRef.current = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        mergeVehicles();
        // With the on-phone cache, the very first result can be an empty copy from the
        // phone. Keep the loader until real data arrives (or the cache already has rides).
        if (!snap.metadata.fromCache || !snap.empty) setDataLoaded(true);
        if (!snap.metadata.fromCache) setVehiclesFromServer(true);
      },
      () => {
        if (user) showError(t("errConnect"));
        setDataLoaded(true);
      }
    );
    const unsubReviews = onSnapshot(
      collection(db, REVIEWS_COLLECTION),
      (snap) => setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => { if (user) showError(t("errReviewsLoad")); }
    );
    // Blocks: admin sees the full list; everyone else only checks their own email (1 read).
    const unsubBlocks = isAdminNow
      ? onSnapshot(
          collection(db, BLOCKS_COLLECTION),
          (snap) => setBlockedUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {}
        )
      : user?.email
      ? onSnapshot(
          doc(db, BLOCKS_COLLECTION, user.email),
          (snap) => setBlockedUsers(snap.exists() ? [{ id: snap.id, ...snap.data() }] : []),
          () => {}
        )
      : (setBlockedUsers([]), () => {});
    return () => {
      clearTimeout(loaderTimer);
      unsubVehicles();
      unsubReviews();
      unsubBlocks();
    };
  }, [dataWanted, isAdminNow, user?.email]);

  // Rider requests ("need a ride" posts): open ones for everyone, plus the person's own.
  useEffect(() => {
    if (!dataWanted) return;
    const parts = {};
    const push = () => {
      const m = new Map();
      Object.values(parts).forEach((arr) => arr.forEach((p) => m.set(p.id, p)));
      setRiderPosts([...m.values()]);
    };
    const subs = [];
    const listen = (key, q) =>
      subs.push(
        onSnapshot(
          q,
          (snap) => { parts[key] = snap.docs.map((d) => ({ id: d.id, ...d.data() })); push(); },
          () => { if (user) showError(t("errRiderPostsLoad")); }
        )
      );
    if (isAdminNow) listen("all", collection(db, RIDER_POSTS_COLLECTION));
    else {
      listen("open", query(collection(db, RIDER_POSTS_COLLECTION), where("status", "==", "open")));
      if (user) {
        listen("mine", query(collection(db, RIDER_POSTS_COLLECTION), where("riderId", "==", user.uid)));
        listen("offered", query(collection(db, RIDER_POSTS_COLLECTION), where("ownerId", "==", user.uid)));
      }
    }
    return () => subs.forEach((u) => u());
  }, [dataWanted, user?.uid, isAdminNow]);

  // The person's own rides (all of them, for "My rides" and their bookings).
  useEffect(() => {
    if (!dataWanted || !user || isAdminNow) {
      myVehRef.current = [];
      mergeVehicles();
      setMyOwnVehKey("");
      return;
    }
    const unsub = onSnapshot(
      query(collection(db, VEHICLES_COLLECTION), where("ownerId", "==", user.uid)),
      (snap) => {
        myVehRef.current = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        mergeVehicles();
        setMyOwnVehKey(snap.docs.map((d) => d.id).sort().join(","));
      },
      () => {}
    );
    return () => unsub();
  }, [dataWanted, user?.uid, isAdminNow]);

  // Bookings: the person's own + bookings on their rides (admin: all).
  useEffect(() => {
    if (!dataWanted) return;
    if (!user) {
      setRequests([]);
      setRequestsLoaded(true);
      return;
    }
    const parts = {};
    const push = () => {
      const m = new Map();
      Object.values(parts).forEach((arr) => arr.forEach((r) => m.set(r.id, r)));
      setRequests([...m.values()]);
    };
    const subs = [];
    const listen = (key, q, main) =>
      subs.push(
        onSnapshot(
          q,
          { includeMetadataChanges: true },
          (snap) => {
            parts[key] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            push();
            if (main && !snap.metadata.fromCache) setRequestsLoaded(true); // real bookings from the server
          },
          () => { if (main) showError(t("errRequestsLoad")); }
        )
      );
    if (isAdminNow) listen("all", collection(db, REQUESTS_COLLECTION), true);
    else {
      listen("mine", query(collection(db, REQUESTS_COLLECTION), where("riderId", "==", user.uid)), true);
      const ids = myOwnVehKey ? myOwnVehKey.split(",") : [];
      for (let i = 0; i < ids.length; i += 30) {
        listen("veh" + i, query(collection(db, REQUESTS_COLLECTION), where("vehicleId", "in", ids.slice(i, i + 30))), false);
      }
    }
    return () => subs.forEach((u) => u());
  }, [dataWanted, user?.uid, isAdminNow, myOwnVehKey]);

  // Chats: only for the person's own bookings (admin: all).
  const myRequestIdsKey = React.useMemo(
    () => requests.filter((r) => !String(r.id).startsWith("temp-")).map((r) => r.id).sort().join(","),
    [requests]
  );
  useEffect(() => {
    if (!dataWanted || !user) {
      setMessages([]);
      return;
    }
    const parts = {};
    const push = () => {
      const m = new Map();
      Object.values(parts).forEach((arr) => arr.forEach((x) => m.set(x.id, x)));
      setMessages([...m.values()]);
    };
    const subs = [];
    const listen = (key, q) =>
      subs.push(
        onSnapshot(
          q,
          (snap) => { parts[key] = snap.docs.map((d) => ({ id: d.id, ...d.data() })); push(); },
          () => { if (user) showError(t("errMessagesLoad")); }
        )
      );
    if (isAdminNow) listen("all", collection(db, MESSAGES_COLLECTION));
    else {
      const ids = myRequestIdsKey ? myRequestIdsKey.split(",") : [];
      if (!ids.length) setMessages([]);
      for (let i = 0; i < ids.length; i += 30) {
        listen("m" + i, query(collection(db, MESSAGES_COLLECTION), where("requestId", "in", ids.slice(i, i + 30))));
      }
    }
    return () => subs.forEach((u) => u());
  }, [dataWanted, user?.uid, isAdminNow, myRequestIdsKey]);

  // Complaints and app feedback: only the admin panel needs them.
  useEffect(() => {
    if (!dataWanted || !isAdminNow) {
      setComplaints([]);
      setAppFeedback([]);
      return;
    }
    const unsubComplaints = onSnapshot(
      collection(db, COMPLAINTS_COLLECTION),
      (snap) => setComplaints(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    const unsubFeedback = onSnapshot(
      collection(db, APP_FEEDBACK_COLLECTION),
      (snap) => setAppFeedback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    return () => {
      unsubComplaints();
      unsubFeedback();
    };
  }, [dataWanted, isAdminNow]);

  // Only admins are allowed (by security rules) to read the full users list
  useEffect(() => {
    if (!user || !ADMIN_EMAILS.includes(user.email)) {
      setAllUsers([]);
      return;
    }
    const unsub = onSnapshot(
      collection(db, USERS_COLLECTION),
      (snap) => setAllUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    const unsubProfiles = onSnapshot(
      collection(db, PROFILES_COLLECTION),
      (snap) => {
        const map = {};
        snap.docs.forEach((d) => (map[d.id] = d.data()));
        setAllProfiles(map);
      },
      () => {}
    );
    const unsubLeads = onSnapshot(
      collection(db, LEADS_COLLECTION),
      (snap) => setLeads(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    const unsubLeadMeta = onSnapshot(
      doc(db, "leadsMeta", "sync"),
      (snap) => setLeadMeta(snap.exists() ? snap.data() : null),
      () => {}
    );
    return () => {
      unsub();
      unsubProfiles();
      unsubLeads();
      unsubLeadMeta();
    };
  }, [user]);

  // Once admin fills in an AdSense Client ID via Settings, load the AdSense script
  // automatically — no more editing index.html required.
  useEffect(() => {
    const clientId = appSettings.adsenseClientId;
    if (!clientId) return;
    if (document.querySelector("script[data-adsbygoogle-id]")) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-adsbygoogle-id", "true");
    document.head.appendChild(script);
  }, [appSettings.adsenseClientId]);

  // Meta Pixel loader (only on the live site, only if the Pixel ID is set)
  useEffect(() => {
    if (!META_PIXEL_ID || typeof window === "undefined" || window.fbq) return;
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return;
    const n = (window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const sc = document.createElement("script");
    sc.async = true;
    sc.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(sc);
    window.fbq("init", META_PIXEL_ID);
  }, []);
  // One PageView per screen, so /ride and /drive visits are counted separately
  // Better ad matching (Meta "Advanced Matching"): after login, tell the Pixel who this
  // is. The Pixel hashes (SHA-256) every value in the browser before sending, so Meta
  // never receives the readable email or phone. Re-runs once the phone number loads.
  useEffect(() => {
    if (!user || !window.fbq) return;
    const pixelId = META_PIXEL_ID || "1799576637777556";
    const ud = { external_id: user.uid, country: "in" };
    const em = (user.email || "").trim().toLowerCase();
    if (em) ud.em = em;
    const ph = normalizeIndianPhone(myPhone);
    if (ph) ud.ph = "91" + ph; // Meta wants digits with country code
    const fn = ((user.displayName || "").trim().split(/\s+/)[0] || "").toLowerCase();
    if (fn && /^[a-z]+$/.test(fn)) ud.fn = fn;
    try {
      window.fbq("init", pixelId, ud);
    } catch {}
  }, [user?.uid, myPhone]);
  const firstPageView = React.useRef(true);
  useEffect(() => {
    // index.html already sends the first PageView the moment the page opens.
    if (firstPageView.current) {
      firstPageView.current = false;
      if (window.__mgPixelEarly) return;
    }
    metaTrack("PageView");
  }, [screen]);

  // Vercel Web Analytics (free): counts visitors on the live site. Must also be
  // switched on once in Vercel → Project → Analytics → Enable.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return;
    if (document.querySelector('script[data-vercel-insights]')) return;
    window.va = window.va || function (...params) { (window.vaq = window.vaq || []).push(params); };
    const s = document.createElement("script");
    s.defer = true;
    s.src = "/_vercel/insights/script.js";
    s.setAttribute("data-vercel-insights", "true");
    document.head.appendChild(s);
  }, []);

  // Phones, the installed app and the Android (TWA) app open the Google popup in a
  // separate tab, which loses the login state ("missing initial state" error).
  // There we sign in with a same-page redirect instead. Desktop keeps the popup.
  // (Redirect needs authDomain = margshri.in + the /__/auth proxy in vercel.json.)
  const isTwaApp = () => {
    try {
      if ((document.referrer || "").startsWith("android-app://")) sessionStorage.setItem("margshri-twa", "1");
      return sessionStorage.getItem("margshri-twa") === "1";
    } catch {
      return false;
    }
  };
  // Installed from Chrome's "Add to Home screen" on Android: Google's login page would open
  // in a separate tab there, so the normal redirect login can't finish.
  const isAndroidHomeScreenApp = () => {
    try {
      const standalone = window.matchMedia("(display-mode: standalone)").matches;
      return standalone && /android/i.test(navigator.userAgent || "") && !isTwaApp();
    } catch {
      return false;
    }
  };
  useEffect(() => { isTwaApp(); }, []);

  const useRedirectLogin = () => {
    try {
      const ua = navigator.userAgent || "";
      const mobile = /android|iphone|ipad|ipod|mobile/i.test(ua);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
      const twa = (document.referrer || "").startsWith("android-app://");
      return mobile || !!standalone || twa;
    } catch {
      return false;
    }
  };

  // Plain-language login errors (no technical codes shown to users).
  const loginErrorText = (err) => {
    const code = (err && err.code) || "";
    if (code === "auth/network-request-failed") return t("errNetwork");
    if (code === "auth/too-many-requests") return t("errTooMany");
    if (code === "auth/account-exists-with-different-credential") return t("errAccountExists");
    return `${t("errGeneric")}${code ? ` (${code.replace("auth/", "")})` : ""}`;
  };
  const QUIET_LOGIN_ERRORS = ["auth/no-auth-event", "auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled", "auth/redirect-cancelled-by-user"];

  // Google blocks its login inside WhatsApp / Instagram / Facebook in-app browsers.
  const isInAppBrowser = () => {
    try {
      const ua = navigator.userAgent || "";
      return /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|Snapchat|LinkedInApp|MicroMessenger|; wv\)/i.test(ua);
    } catch {
      return false;
    }
  };
  const isIOSDevice = () => /iphone|ipad|ipod/i.test((typeof navigator !== "undefined" && navigator.userAgent) || "");
  const chromeIntentUrl = () => {
    // Keep the ad's tracking (fbclid, utm) and ask Chrome to start Google login right away.
    const params = new URLSearchParams(window.location.search);
    params.set("login", "1");
    const path = `${window.location.host}${window.location.pathname}?${params.toString()}`;
    return `intent://${path}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(window.location.href)};end`;
  };

  // Finish a redirect login when the page comes back from Google.
  useEffect(() => {
    getRedirectResult(auth)
      .catch((err) => {
        if (err && !QUIET_LOGIN_ERRORS.includes(err.code)) showError(loginErrorText(err));
      })
      .finally(() => {
        try { localStorage.removeItem("margshri-login-pending"); } catch {}
        setLoginBusy(false);
      });
    // Safety net: never leave the loader on screen for more than 15 seconds.
    const timer = setTimeout(() => setLoginBusy(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  const startRedirectLogin = () => {
    try { localStorage.setItem("margshri-login-pending", String(Date.now())); } catch {}
    setLoginBusy(true);
    signInWithRedirect(auth, googleProvider).catch((err) => {
      try { localStorage.removeItem("margshri-login-pending"); } catch {}
      setLoginBusy(false);
      if (!QUIET_LOGIN_ERRORS.includes(err && err.code)) showError(loginErrorText(err));
    });
  };

  const signInWithGoogle = () => {
    if (!navigator.onLine) {
      showError(t("errNetwork"));
      return;
    }
    if (isInAppBrowser()) {
      setLoginErr("");
      setInappCopied(false);
      setLoginStage("inapp");
      setShowLoginModal(true);
      return;
    }
    if (useRedirectLogin()) {
      // 1) Google's own account picker on top of the page (works inside the installed app).
      googleOneTap().then(async (result) => {
        if (result.status === "ok") {
          setLoginBusy(true);
          try {
            await signInWithCredential(auth, GoogleAuthProvider.credential(result.idToken));
          } catch (err) {
            if (!QUIET_LOGIN_ERRORS.includes(err && err.code)) showError(loginErrorText(err));
          } finally {
            setLoginBusy(false);
          }
          return;
        }
        if (result.status === "cancelled") return;
        setOneTapReason(result.reason || "");
        // 2) Picker not available. Inside the Android home-screen app → open Google's page
        //    directly; the result comes back through /oauth-callback.
        if (isAndroidHomeScreenApp()) {
          startGoogleOAuthNavigation();
          return;
        }
        // 3) Normal phone browser / TWA → same-page redirect works.
        startRedirectLogin();
      });
      return;
    }
    signInWithPopup(auth, googleProvider).catch((err) => {
      // Popup blocked or not supported → fall back to redirect.
      if (err && (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment")) {
        startRedirectLogin();
        return;
      }
      if (QUIET_LOGIN_ERRORS.includes(err && err.code)) return;
      showError(loginErrorText(err));
    });
  };

  // Coming back from the direct Google sign-in (/oauth-callback).
  useEffect(() => {
    if (!OAUTH_RETURN) return;
    if (OAUTH_RETURN.idToken) {
      setLoginBusy(true);
      signInWithCredential(auth, GoogleAuthProvider.credential(OAUTH_RETURN.idToken))
        .catch((err) => {
          if (!QUIET_LOGIN_ERRORS.includes(err && err.code)) showError(loginErrorText(err));
        })
        .finally(() => setLoginBusy(false));
    } else if (OAUTH_RETURN.error && OAUTH_RETURN.error !== "access_denied") {
      showError(t("errGeneric"));
    }
  }, []);

  // Opened from the home-screen app's "Open Chrome and log in" → start Google login here.
  useEffect(() => {
    if (authLoading) return;
    let wantsLogin = false;
    try {
      const params = new URLSearchParams(window.location.search);
      wantsLogin = params.get("login") === "1";
      if (wantsLogin) {
        params.delete("login");
        const q = params.toString();
        window.history.replaceState(window.history.state, "", window.location.pathname + (q ? `?${q}` : ""));
      }
    } catch {}
    if (wantsLogin && !user) signInWithGoogle();
  }, [authLoading]);

  // ---- Email link (passwordless) login: free on the Spark plan ----
  const EMAIL_KEY = "margshri-email-for-login";
  const openLogin = () => {
    setLoginErr("");
    setLoginStage("choose");
    setShowLoginModal(true);
  };

  const sendEmailLoginLink = async () => {
    const email = loginEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setLoginErr(t("loginEmailInvalid"));
      return;
    }
    setLoginErr("");
    setLoginStage("sending");
    try {
      await sendSignInLinkToEmail(auth, email, { url: `${window.location.origin}/`, handleCodeInApp: true });
      try { localStorage.setItem(EMAIL_KEY, email); } catch {}
      setLoginStage("sent");
    } catch (err) {
      setLoginErr(err && err.code === "auth/network-request-failed" ? t("errNetwork") : t("loginEmailFailed"));
      setLoginStage("email");
    }
  };

  const finishEmailLogin = async (email) => {
    setLoginStage("finishing");
    setLoginErr("");
    try {
      await signInWithEmailLink(auth, email, window.location.href);
      try { localStorage.removeItem(EMAIL_KEY); } catch {}
      setShowLoginModal(false);
    } catch (err) {
      const code = err && err.code;
      if (code === "auth/invalid-email") {
        setLoginErr(t("loginEmailInvalid"));
        setLoginStage("confirm");
        return;
      }
      setLoginErr(t("loginLinkExpired"));
      setLoginStage("choose");
    } finally {
      // Remove the one-time code from the address bar.
      try { window.history.replaceState(null, "", `${window.location.pathname}`); } catch {}
    }
  };

  // When someone opens the login link from their email, finish the login here.
  useEffect(() => {
    let isLink = false;
    try { isLink = isSignInWithEmailLink(auth, window.location.href); } catch {}
    if (!isLink) return;
    let saved = "";
    try { saved = localStorage.getItem(EMAIL_KEY) || ""; } catch {}
    setShowLoginModal(true);
    if (saved) {
      finishEmailLogin(saved);
    } else {
      setLoginStage("confirm");
    }
  }, []);

  const logOut = () => {
    signOut(auth);
    setScreen("landing");
  };

  const pendingActionRef = React.useRef(null);

  // If a pending action was queued because the person wasn't logged in,
  // run it automatically the moment login succeeds.
  useEffect(() => {
    if (user && pendingActionRef.current) {
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      action();
    }
  }, [user]);

  const requireAuth = (action) => {
    if (!user) {
      pendingActionRef.current = action;
      signInWithGoogle();
      return;
    }
    action();
  };

  const enter = (chosenRole) => {
    setScreen(chosenRole === "rider" ? "rider" : "owner");
  };

  // ---- Phone notifications (Firebase Cloud Messaging) ----
  const [notifSupported, setNotifSupported] = useState(false);
  const [notifPerm, setNotifPerm] = useState(() => (typeof Notification !== "undefined" ? Notification.permission : "unsupported"));
  const [notifHidden, setNotifHidden] = useState(() => {
    try { return Number(localStorage.getItem("margshri-notif-later") || 0) > Date.now(); } catch { return false; }
  });
  // Set once the login record is read/written, so nothing else writes the user record
  // first (which would hide a brand-new signup from the "new account" check).
  const [userDocReady, setUserDocReady] = useState("");
  const [notifChecked, setNotifChecked] = useState(false);
  useEffect(() => {
    if (!FCM_VAPID_KEY || typeof Notification === "undefined" || !("serviceWorker" in navigator)) { setNotifChecked(true); return; }
    // Wait until the first screen has loaded before fetching the notifications code.
    const timer = setTimeout(() => {
      loadMessaging()
        .then((m) => m.isSupported())
        .then((ok) => setNotifSupported(!!ok))
        .catch(() => {})
        .finally(() => setNotifChecked(true));
    }, 4000);
    return () => clearTimeout(timer);
  }, []);
  // Why alerts can't work on this phone right now (shown as help, and saved for the admin).
  const notifStandalone = (() => {
    try { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; } catch { return false; }
  })();
  const notifState = !notifChecked
    ? "checking"
    : notifSupported
      ? (notifPerm === "granted" ? "on" : notifPerm === "denied" ? "blocked" : "off")
      : isInAppBrowser()
        ? "inapp"
        : isIOSDevice() && !notifStandalone
          ? "ios_browser"
          : "unsupported";
  // Save it on the user's own record so the admin can see who will actually get alerts.
  useEffect(() => {
    if (!user || notifState === "checking" || userDocReady !== user.uid) return;
    const device = isIOSDevice() ? "iphone" : /android/i.test(navigator.userAgent || "") ? "android" : "desktop";
    setDoc(doc(db, USERS_COLLECTION, user.uid), { notif: notifState, notifDevice: device, notifApp: notifStandalone, notifAt: Date.now() }, { merge: true }).catch(() => {});
  }, [user?.uid, notifState, userDocReady]);
  const [notifTested, setNotifTested] = useState(() => {
    try { return localStorage.getItem("mg_notif_tested") === "1"; } catch { return false; }
  });
  const [notifAsk, setNotifAsk] = useState(""); // "driver" | "rider": ask right after a post / booking
  const sendTestNotif = async () => {
    try {
      if (!auth.currentUser) return;
      await saveFcmToken().catch(() => {});
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ type: "test" }),
      });
      const j = await res.json().catch(() => ({}));
      if (j.sent > 0) {
        showSuccess(t("notifTestSent"));
        setNotifTested(true);
        try { localStorage.setItem("mg_notif_tested", "1"); } catch {}
      } else {
        showError(t("notifTestFail"));
      }
    } catch {
      showError(t("notifTestFail"));
    }
  };
  const saveFcmToken = async () => {
    const reg = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const { getMessaging, getToken } = await loadMessaging();
    const token = await getToken(getMessaging(), { vapidKey: FCM_VAPID_KEY, serviceWorkerRegistration: reg });
    if (token && auth.currentUser) {
      await setDoc(doc(db, FCM_TOKENS_COLLECTION, auth.currentUser.uid), { tokens: arrayUnion(token), lang, updatedAt: Date.now() }, { merge: true });
    }
  };
  // Already allowed on this phone → keep its token fresh after every login.
  useEffect(() => {
    if (!user || !notifSupported || notifPerm !== "granted") return;
    saveFcmToken().catch(() => {});
  }, [user?.uid, notifSupported, notifPerm, lang]);
  // App open in front: show the alert as a normal phone notification too.
  useEffect(() => {
    if (!notifSupported || notifPerm !== "granted") return;
    let unsub = () => {};
    let cancelled = false;
    loadMessaging()
      .then(({ getMessaging, onMessage }) => {
        if (cancelled) return;
        unsub = onMessage(getMessaging(), (payload) => {
          const n = payload.notification || {};
          navigator.serviceWorker.getRegistration("/firebase-messaging-sw.js").then((reg) => {
            if (reg) reg.showNotification(n.title || "Margshri", { body: n.body || "", icon: "/icon-192.png", data: { link: (payload.fcmOptions && payload.fcmOptions.link) || "/" } });
          });
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      unsub();
    };
  }, [notifSupported, notifPerm]);
  const enableNotifications = async () => {
    try {
      const perm = await Notification.requestPermission();
      setNotifPerm(perm);
      if (perm === "granted") {
        await saveFcmToken();
        showSuccess(t("notifDone"));
      } else if (perm === "denied") {
        showError(t("notifBlocked"));
      }
      return perm;
    } catch {
      showError(t("notifBlocked"));
      return "denied";
    }
  };

  // ---- Route alerts: "tell me when a ride is posted on this route" ----
  const [myAlerts, setMyAlerts] = useState([]);
  useEffect(() => {
    if (!user) { setMyAlerts([]); return; }
    const unsub = onSnapshot(
      query(collection(db, ROUTE_ALERTS_COLLECTION), where("uid", "==", user.uid)),
      (snap) => setMyAlerts(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((a) => !a.expiresAt || a.expiresAt > Date.now())),
      () => {}
    );
    return () => unsub();
  }, [user?.uid]);
  const sameText = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const findAlert = (from, to, type) => myAlerts.find((a) => sameText(a.from, from) && sameText(a.to, to) && a.type === type && a.mode === mode);
  // quiet = used automatically after posting a ride request: no messages, no permission prompt
  const createRouteAlert = async (from, to, type, quiet = false) => {
    from = String(from || "").trim();
    to = String(to || "").trim();
    if (!from || !to) { if (!quiet) showError(t("alertNeedFromTo")); return; }
    if (findAlert(from, to, type)) return;
    if (myAlerts.length >= MAX_ROUTE_ALERTS) { if (!quiet) showError(t("alertMax")); return; }
    let perm = notifPerm;
    if (perm !== "granted") {
      if (quiet) return;
      if (!notifSupported) { showError(t("alertNeedsNotif")); return; }
      perm = await enableNotifications();
      if (perm !== "granted") return;
    }
    try {
      await addDoc(collection(db, ROUTE_ALERTS_COLLECTION), {
        uid: auth.currentUser.uid,
        from: from.slice(0, 100),
        to: to.slice(0, 100),
        type,
        mode,
        lang,
        createdAt: Date.now(),
        expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      });
      if (!quiet) showSuccess(t("alertSaved"));
    } catch {
      if (!quiet) showError(t("errGenericSave"));
    }
  };
  const removeRouteAlert = async (id) => {
    try {
      await deleteDoc(doc(db, ROUTE_ALERTS_COLLECTION, id));
      showSuccess(t("alertRemoved"));
    } catch {
      showError(t("errGenericSave"));
    }
  };
  const notifLater = () => {
    setNotifHidden(true);
    try { localStorage.setItem("margshri-notif-later", String(Date.now() + 3 * 24 * 60 * 60 * 1000)); } catch {}
  };
  const showNotifBanner = !!user && notifSupported && notifPerm === "default" && !notifHidden;
  // Ask the server to alert the other person. Fire-and-forget: never blocks the app.
  const lastChatNotifyRef = React.useRef({});
  // ---- Live booking alerts: a tone + a card on screen while the app is open ----
  // Driver: a new seat request on one of their rides. Rider: the driver confirmed
  // (or declined) their seat. Push notifications cover the app-closed case.
  const [bookingAlert, setBookingAlert] = useState(null); // { kind: "driver" | "riderOk" | "riderNo", req }
  const seenReqRef = React.useRef(null);
  const playAlertTone = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        const notes = [[880, 0], [1175, 0.18], [1568, 0.36], [880, 0.8], [1175, 0.98], [1568, 1.16]];
        notes.forEach(([f, at]) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
          g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + at + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.16);
          o.connect(g).connect(ctx.destination);
          o.start(ctx.currentTime + at);
          o.stop(ctx.currentTime + at + 0.18);
        });
        setTimeout(() => ctx.close().catch(() => {}), 2000);
      }
    } catch {}
    try { if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 400]); } catch {}
  };
  useEffect(() => {
    if (!user || !requestsLoaded || !dataLoaded) return; // wait for rides too, so "my rides" is known
    const real = requests.filter((r) => !String(r.id).startsWith("temp-"));
    const prev = seenReqRef.current;
    seenReqRef.current = new Map(real.map((r) => [r.id, r.status]));
    const myRides = new Set(vehicles.filter((v) => v.ownerId === user.uid).map((v) => v.id));
    if (!prev) {
      // First load: if riders are already waiting for this driver's answer, say so once.
      const waiting = real.filter(
        (r) => myRides.has(r.vehicleId) && r.riderId !== user.uid && r.status === "pending" && (!r.rideTimestamp || r.rideTimestamp > Date.now())
      );
      if (waiting.length) {
        setBookingAlert({ kind: "driverPending", req: waiting[0], count: waiting.length });
        playAlertTone();
      }
      return;
    }
    const fresh = (r) => Date.now() - (r.createdAt || 0) < 30 * 60 * 1000;
    for (const r of real) {
      const before = prev.get(r.id);
      if (myRides.has(r.vehicleId) && r.riderId !== user.uid && before === undefined && ["pending", "accepted"].includes(r.status) && fresh(r)) {
        setBookingAlert({ kind: "driver", req: r });
        playAlertTone();
        return;
      }
      if (r.riderId === user.uid && !myRides.has(r.vehicleId)) {
        const nowOk = r.status === "accepted" && (before === "pending" || (before === undefined && fresh(r)));
        if (nowOk) {
          setBookingAlert({ kind: "riderOk", req: r });
          playAlertTone();
          return;
        }
        if (r.status === "rejected" && before === "pending") {
          setBookingAlert({ kind: "riderNo", req: r });
          playAlertTone();
          return;
        }
      }
    }
  }, [requests, requestsLoaded, dataLoaded, user?.uid, vehicles]);

  const remindDriver = async (requestId) => {
    try {
      if (!auth.currentUser) return;
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ type: "request_remind", id: requestId }),
      });
      const j = await res.json().catch(() => ({}));
      setRequests((prev) => prev.map((x) => (x.id === requestId ? { ...x, remindedAt: Date.now() } : x)));
      if (j.sent > 0) showSuccess(t("nudgeDriverSent"));
      else showError(t("nudgeDriverNoAlert"));
    } catch {
      showError(t("errGenericSave"));
    }
  };
  const notifyOther = async (type, id) => {
    try {
      if (!id || !auth.currentUser) return;
      if (type === "message") {
        const key = activeChat?.requestId || "";
        const last = lastChatNotifyRef.current[key] || 0;
        if (Date.now() - last < 60 * 1000) return; // at most one chat alert a minute per chat
        lastChatNotifyRef.current[key] = Date.now();
      }
      const idToken = await auth.currentUser.getIdToken();
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ type, id }),
        keepalive: true,
      }).catch(() => {});
    } catch {}
  };
  // ---------- Leads (admin) ----------
  // Phone number (last 10 digits) → uid of an app user, to spot leads who already joined.
  const phoneToUid = React.useMemo(() => {
    const m = {};
    Object.entries(allProfiles).forEach(([uid, p]) => {
      const d = leadDigits10(p?.phone);
      if (d.length === 10) m[d] = uid;
    });
    return m;
  }, [allProfiles]);
  const isAdminUser = !!(user && ADMIN_EMAILS.includes(user.email));
  // A lead whose phone matches an app user has joined: mark converted automatically.
  useEffect(() => {
    if (!isAdminUser) return;
    leads.forEach((l) => {
      const uid = phoneToUid[l.phone10 || leadDigits10(l.phone)];
      if (uid && l.status !== "converted" && l.status !== "lost" && !l.autoConverted) {
        updateDoc(doc(db, LEADS_COLLECTION, l.id), { status: "converted", convertedUid: uid, autoConverted: true, updatedAt: Date.now() }).catch(() => {});
      }
    });
  }, [leads, phoneToUid, isAdminUser]);
  const updateLead = async (lead, changes) => {
    try {
      await updateDoc(doc(db, LEADS_COLLECTION, lead.id), { ...changes, updatedAt: Date.now() });
    } catch {
      showError(t("leadSaveFailed"));
    }
  };
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  // Older leads only have lastContactAt (all from WhatsApp then); newer ones keep each channel apart.
  const leadWaAt = (l) => l.lastWaAt || (!l.lastCallAt && !l.lastSmsAt ? l.lastContactAt || 0 : 0);
  const waSentToday = leads.filter((l) => leadWaAt(l) >= startOfToday).length;
  const smsSentToday = leads.filter((l) => (l.lastSmsAt || 0) >= startOfToday).length;
  const callsToday = leads.filter((l) => (l.lastCallAt || 0) >= startOfToday).length;
  const isIOSPhone = /iphone|ipad|ipod/i.test(typeof navigator !== "undefined" ? navigator.userAgent : "");
  const openLeadSms = (lead) => {
    const d = leadDigits10(lead.phone);
    if (d.length !== 10) return showError(t("leadNoPhone"));
    if (smsSentToday >= LEAD_SMS_DAILY_LIMIT && (lead.lastSmsAt || 0) < startOfToday) {
      return showError(t("leadSmsLimit").replace("{n}", LEAD_SMS_DAILY_LIMIT));
    }
    const body = encodeURIComponent(leadSms(lead));
    window.location.href = isIOSPhone ? `sms:+91${d}&body=${body}` : `sms:+91${d}?body=${body}`;
    updateLead(lead, {
      status: lead.status === "new" ? "messaged" : lead.status,
      smsCount: (lead.smsCount || 0) + 1,
      lastSmsAt: Date.now(),
      lastContactAt: Date.now(),
    });
  };
  const markLeadCalled = (lead) => {
    updateLead(lead, { callCount: (lead.callCount || 0) + 1, lastCallAt: Date.now(), lastContactAt: Date.now() });
  };
  const setLeadCallOutcome = (lead, outcome) => {
    const changes = { callOutcome: outcome, lastCallAt: lead.lastCallAt && lead.lastCallAt >= startOfToday ? lead.lastCallAt : Date.now(), lastContactAt: Date.now() };
    if (!lead.lastCallAt || lead.lastCallAt < startOfToday) changes.callCount = (lead.callCount || 0) + 1;
    if (outcome === "talked") changes.status = lead.status === "converted" ? "converted" : "called";
    if (outcome === "refused" || outcome === "wrong") changes.status = "lost";
    if (outcome === "later") changes.followUpAt = Date.now() + 24 * 60 * 60 * 1000;
    updateLead(lead, changes);
  };
  const openLeadWhatsApp = (lead, kind) => {
    const d = leadDigits10(lead.phone);
    if (d.length !== 10) return showError(t("leadNoPhone"));
    if (waSentToday >= LEAD_WA_DAILY_LIMIT && leadWaAt(lead) < startOfToday) {
      return showError(t("leadWaLimit").replace("{n}", LEAD_WA_DAILY_LIMIT));
    }
    window.open(`https://wa.me/91${d}?text=${encodeURIComponent(leadMessage(lead, kind))}`, "_blank", "noopener");
    updateLead(lead, {
      status: lead.status === "new" ? "messaged" : lead.status,
      contactCount: (lead.contactCount || 0) + 1,
      lastContactAt: Date.now(),
      lastWaAt: Date.now(),
    });
  };
  const leadApi = async (action) => {
    if (!auth.currentUser || leadBusy) return;
    setLeadBusy(action);
    setLeadInfo("");
    try {
      const idToken = await auth.currentUser.getIdToken();
      const r = await fetch(`/api/leads?action=${action}`, { method: "POST", headers: { Authorization: `Bearer ${idToken}` } });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || data.error) throw new Error(data.error || `Error ${r.status}`);
      if (action === "sync") setLeadInfo(t("leadSyncDone").replace("{found}", data.found).replace("{added}", data.added).replace("{forms}", data.forms));
      else setLeadInfo(data.connected ? t("leadConnected") : t("leadNotConnected"));
    } catch (e) {
      setLeadInfo(`⚠️ ${e.message}`);
    } finally {
      setLeadBusy("");
    }
  };
  const leadNeedsFollowUp = (l) => {
    const now = Date.now();
    if (l.status === "converted" || l.status === "lost") return false;
    if (l.followUpAt) return now >= l.followUpAt; // "call later" sets this
    if (l.callOutcome === "noanswer") return now - (l.lastCallAt || 0) > 20 * 60 * 60 * 1000; // try again next day
    if (l.status === "new") return now - (l.createdAt || l.receivedAt || now) > 24 * 60 * 60 * 1000;
    return now - (l.lastContactAt || l.updatedAt || now) > LEAD_FOLLOWUP_MS;
  };

  // ---------- Route summary (admin overview): no names or numbers, only counts ----------
  const routeSummary = React.useMemo(() => {
    if (!isAdminUser) return [];
    const now = Date.now();
    const week = now + 7 * 24 * 60 * 60 * 1000;
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
    const rows = {};
    const row = (from, to) => {
      const a = routeArea(from), b = routeArea(to);
      const key = `${a} → ${b}`;
      if (!rows[key]) rows[key] = { key, from: a, to: b, drivers: new Set(), fares: {}, rides: 0, seats: 0, riders: 0, missed: 0, bookings: 0, done: 0 };
      return rows[key];
    };
    vehicles.forEach((v) => {
      if (!v.timestamp || v.timestamp < now || v.timestamp > week) return;
      const r = row(v.from, v.to);
      r.rides++;
      r.seats += Number(v.seats) || 0;
      if (v.ownerId) r.drivers.add(v.ownerId);
      const fare = Number(v.price);
      if (fare > 0) r.fares[v.ownerId || v.id] = fare; // one fare per driver, so repeat rides don't tilt it
    });
    riderPosts.forEach((rp) => {
      if (rp.status !== "open") return;
      if (rp.timestamp && rp.timestamp < now - 12 * 60 * 60 * 1000) {
        // The time passed and no driver took it: a rider we lost on this route.
        if (rp.timestamp >= monthAgo) row(rp.from, rp.to).missed++;
        return;
      }
      row(rp.from, rp.to).riders++;
    });
    requests.forEach((rq) => {
      if (rq.status === "rejected" || rq.status === "cancelled") return;
      if ((rq.createdAt || rq.rideTimestamp || 0) < monthAgo) return;
      const rr = row(rq.from, rq.to);
      rr.bookings++;
      if (rq.status === "completed") rr.done++;
    });
    return Object.values(rows)
      .map((r) => {
        const drivers = r.drivers.size;
        const fl = Object.values(r.fares);
        const fareMin = fl.length ? Math.min(...fl) : 0;
        const fareMax = fl.length ? Math.max(...fl) : 0;
        const fareAvg = fl.length ? Math.round(fl.reduce((x, y) => x + y, 0) / fl.length) : 0;
        const signal = drivers > 0 && r.riders > 0 ? "match" : drivers > 0 ? "needRiders" : r.riders > 0 || r.missed > 0 ? "needDrivers" : "quiet";
        return { ...r, drivers, signal, fareMin, fareMax, fareAvg };
      })
      .filter((r) => r.rides || r.riders || r.missed || r.bookings)
      .sort((a, b) => b.drivers + b.riders + b.missed - (a.drivers + a.riders + a.missed) || b.rides - a.rides);
  }, [isAdminUser, vehicles, riderPosts, requests]);

  const [notifHelpHidden, setNotifHelpHidden] = useState(() => {
    try { return Number(localStorage.getItem("mg_notif_help_later") || 0) > Date.now(); } catch { return false; }
  });
  const hideNotifHelp = () => {
    setNotifHelpHidden(true);
    try { localStorage.setItem("mg_notif_help_later", String(Date.now() + 3 * 24 * 60 * 60 * 1000)); } catch {}
  };
  const NotifBanner = () => {
    if (!user) return null;
    if (notifState === "on" && !notifTested) {
      return (
        <div style={{ background: "#EEF7F5", borderColor: "#BFE3DB" }} className="border rounded-2xl px-3 py-2.5 mb-4 flex items-center gap-2">
          <span className="text-base">🔔</span>
          <p style={{ color: COLORS.night }} className="text-xs font-semibold flex-1">{t("notifIsOn")}</p>
          <button onClick={sendTestNotif} style={{ background: COLORS.teal, color: "white" }} className="text-xs font-bold px-3 py-1.5 rounded-lg shrink-0">{t("notifTestBtn")}</button>
        </div>
      );
    }
    if (["blocked", "inapp", "ios_browser"].includes(notifState) && !notifHelpHidden) {
      const steps = notifState === "blocked" ? t("notifHelpBlocked") : notifState === "inapp" ? t("notifHelpInapp") : t("notifHelpIos");
      return (
        <div style={{ background: "#FDECEA", borderColor: "#F5C2BC" }} className="border rounded-2xl p-3 mb-4 flex items-start gap-3">
          <div style={{ background: COLORS.coral }} className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-lg">🔕</div>
          <div className="flex-1 min-w-0">
            <p style={{ color: COLORS.night }} className="text-sm font-bold">{t("notifOffTitle")}</p>
            <p style={{ color: "#7A2A22" }} className="text-xs mt-1 leading-snug whitespace-pre-line">{steps}</p>
            <div className="flex gap-2 mt-2">
              {notifState === "inapp" && (
                <button onClick={() => { try { window.location.href = chromeIntentUrl(); } catch {} }} style={{ background: COLORS.night, color: "white" }} className="text-xs font-bold px-3 py-1.5 rounded-lg">{t("notifOpenChrome")}</button>
              )}
              {notifState === "blocked" && (
                <button onClick={() => window.location.reload()} style={{ background: COLORS.night, color: "white" }} className="text-xs font-bold px-3 py-1.5 rounded-lg">{t("notifRecheck")}</button>
              )}
              <button onClick={hideNotifHelp} style={{ color: "#7A2A22" }} className="text-xs font-semibold px-2 py-1.5">{t("notifLater")}</button>
            </div>
          </div>
        </div>
      );
    }
    return showNotifBanner ? (
      <div style={{ background: "#FDF1DE", borderColor: "#F2D3A0" }} className="border rounded-2xl p-3 mb-4 flex items-start gap-3">
        <div style={{ background: COLORS.amber }} className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-lg">🔔</div>
        <div className="flex-1 min-w-0">
          <p style={{ color: COLORS.night }} className="text-sm font-bold">{t("notifTitle")}</p>
          <p style={{ color: "#5B3B05" }} className="text-xs mt-0.5">{t("notifBody")}</p>
          <div className="flex gap-2 mt-2">
            <button onClick={enableNotifications} style={{ background: COLORS.night, color: "white" }} className="text-xs font-bold px-3 py-1.5 rounded-lg">{t("notifOn")}</button>
            <button onClick={notifLater} style={{ color: "#8A5A08" }} className="text-xs font-semibold px-2 py-1.5">{t("notifLater")}</button>
          </div>
        </div>
      </div>
    ) : null;
  };

  const withSync = async (fn) => {
    setSyncing(true);
    setErrorMsg("");
    try {
      await fn();
    } catch {
      showError(t("errGenericSave"));
    } finally {
      setSyncing(false);
    }
  };

  const sendRequest = (vehicle) => {
    // A driver can't book a seat on their own ride.
    if (user && vehicle.ownerId === user.uid) {
      showError(t("errOwnRide"));
      return;
    }
    // One active request per ride is enough: no repeat taps.
    if (user && requests.some((r) => r.vehicleId === vehicle.id && r.riderId === user.uid && ["pending", "accepted"].includes(r.status))) {
      showError(t("errAlreadyRequested"));
      return;
    }
    const seatsRequested = getSeatCount(vehicle.id, vehicle.seats);
    const dest = getSelectedDest(vehicle);
    const offeredFare = getOfferPrice(vehicle);

    // Guard: even for instant booking, never let a request exceed available seats
    if (vehicle.instantBooking && seatsRequested > (vehicle.seats || 0)) {
      showError(t("errSeatsLeft").replace("{n}", vehicle.seats || 0));
      return;
    }

    return withSync(async () => {
      const newReq = {
        riderName: name,
        riderId: user?.uid || null,
        riderPhoto: user?.photoURL || null,
        riderPhone: myPhone || null,
        vehicleId: vehicle.id,
        from: vehicle.from,
        to: dest.name,
        fare: offeredFare,
        listedFare: dest.price,
        mode: vehicle.mode,
        type: vehicle.type,
        owner: vehicle.owner,
        status: vehicle.instantBooking ? "accepted" : "pending",
        seats: seatsRequested,
        rideTimestamp: vehicle.timestamp || null,
        rideTime: vehicle.time || null,
        createdAt: Date.now(),
      };
      setRequests((prev) => [...prev, { id: "temp-" + Date.now(), ...newReq }]);
      addDoc(collection(db, REQUESTS_COLLECTION), newReq)
        .then((ref) => {
          notifyOther("request_new", ref.id);
          metaTrack("BookSeat", {}, true, "book_" + ref.id);
          if (notifSupported && notifPerm === "default") setNotifAsk("rider");
        })
        .catch(() => {
          showError(t("errRequestSave"));
        });

      // Instant booking: seats left update automatically, because they are counted from
      // accepted bookings. The owner's app also saves the new number (see sync below).
    });
  };

  const respond = (id, status) => {
    const req = requests.find((r) => r.id === id);

    // Guard: don't allow accepting more seats than are actually left on the vehicle
    if (status === "accepted" && req) {
      const vehicle = vehicles.find((v) => v.id === req.vehicleId);
      const seatsBooked = req.seats || 1;
      if (vehicle && seatsBooked > (vehicle.seats || 0)) {
        showError(t("errSeatsTooMany").replace("{n}", vehicle.seats || 0).replace("{m}", seatsBooked));
        return;
      }
    }

    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    updateDoc(doc(db, REQUESTS_COLLECTION, id), { status })
      .then(() => {
        if (["accepted", "rejected", "cancelled"].includes(status)) notifyOther("request_update", id);
      })
      .catch(() => {
        showError(t("errStatusSave"));
      });

    // On acceptance, deduct the booked seats from the vehicle's available seats
    // Seats left are recalculated from bookings automatically; the owner's app saves the
    // new number to the vehicle record (see the sync effect).
  };

  const maxSeatsFor = (type) => (type === "bike" ? 1 : type === "bus" ? 60 : 8);
  const validateVehicleForm = (f) => {
    const e = {};
    if (!f.from.trim()) e.from = t("errFrom");
    if (!f.to.trim()) e.to = t("errTo");
    if (f.from.trim() && f.to.trim() && f.from.trim().toLowerCase() === f.to.trim().toLowerCase()) e.to = t("errSameRoute");
    if (!f.date) e.date = t("errDate");
    if (!f.clock) e.clock = t("errTime");
    if (f.date && f.clock) {
      const ts = new Date(`${f.date}T${f.clock}`).getTime();
      if (!ts || ts < Date.now() - 5 * 60 * 1000) e.clock = t("errPast");
    }
    const max = maxSeatsFor(f.type);
    const seats = Number(f.seats);
    if (!f.seats || !Number.isInteger(seats) || seats < 1 || seats > max) e.seats = t("errSeats").replace("{max}", max);
    const price = Number(f.price);
    const fareCap = mode === "local" ? MAX_FARE_LOCAL : MAX_FARE_OUTSTATION;
    if (f.price === "" || !Number.isFinite(price) || price < 1) e.price = t("errPrice");
    else if (price > fareCap) e.price = t(mode === "local" ? "errFareLocal" : "errFareOut").replace("{max}", fareCap);
    if (f.routeType === "multi" && (f.stops || []).some((st) => st.name.trim() && Number(st.price) > fareCap)) {
      e.price = t(mode === "local" ? "errFareLocal" : "errFareOut").replace("{max}", fareCap);
    }
    return e;
  };
  // Update a form field and clear its error as soon as the owner fixes it
  const setVField = (key, value) => {
    setVform((prev) => ({ ...prev, [key]: value }));
    if (vErrors[key] || (key === "date" && vErrors.clock)) setVErrors((prev) => { const n = { ...prev }; delete n[key]; if (key === "date") delete n.clock; return n; });
  };

  const postVehicle = () =>
    withSync(async () => {
      const errs = validateVehicleForm(vform);
      setVErrors(errs);
      if (Object.keys(errs).length) {
        showError(t("errFixForm"));
        const first = ["from", "to", "date", "clock", "seats", "price"].find((k) => errs[k]);
        setTimeout(() => document.getElementById("vf-" + first)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
        return;
      }
      // One date, or every chosen weekday for 1–2 weeks (max 14 rides)
      const dates = repeat.on
        ? repeatDates(vform.date, repeat.days, repeat.weeks).filter((d) => new Date(`${d}T${vform.clock}`).getTime() >= Date.now() - 5 * 60 * 1000)
        : [vform.date];
      if (!dates.length) {
        showError(t("errRepeatDays"));
        return;
      }
      const newVehicle = {
        owner: name,
        ownerId: user?.uid || null,
        ownerPhoto: user?.photoURL || null,
        ownerPhone: myPhone || null,
        type: vform.type,
        vehicleName: vform.vehicleName.trim(),
        vehicleNumber: vform.vehicleNumber.trim().toUpperCase(),
        from: vform.from,
        to: vform.to,
        mode,
        seats: Number(vform.seats),
        totalSeats: Number(vform.seats),
        time: formatDateTime(vform.date, vform.clock),
        timestamp: new Date(`${vform.date}T${vform.clock}`).getTime() || 0,
        duration: vform.duration.trim(),
        price: Number(vform.price),
        instantBooking: vform.instantBooking,
        tags: vform.tags,
        routeType: vform.routeType,
        stops: vform.routeType === "multi" ? vform.stops.filter((s) => s.name.trim()).map((s) => ({ name: s.name.trim(), price: Number(s.price) || 0 })) : [],
      };
      const createdAt = Date.now();
      const repeatGroup = dates.length > 1 ? `${user?.uid || "x"}-${createdAt}` : null;
      const batch = writeBatch(db);
      const rides = dates.map((d) => {
        const ref = doc(collection(db, VEHICLES_COLLECTION));
        const ride = {
          ...newVehicle,
          time: formatDateTime(d, vform.clock),
          timestamp: new Date(`${d}T${vform.clock}`).getTime() || 0,
          createdAt,
          ...(repeatGroup ? { repeatGroup } : {}),
        };
        batch.set(ref, ride);
        return { ref, ride };
      });
      // Show them immediately — don't make the user wait for the network round-trip
      setVehicles((prev) => [...prev, ...rides.map(({ ride }, i) => ({ id: "temp-" + createdAt + "-" + i, ...ride }))]);
      setVform({ type: "car", from: "", to: "", seats: "", date: "", clock: "", price: "", duration: "", vehicleName: "", vehicleNumber: "", instantBooking: false, tags: { womenOnly: false, nonSmoker: false, ac: false, luggage: false }, routeType: "direct", stops: [] });
      setRepeat((r) => ({ ...r, on: false }));
      if (rides.length > 1) showSuccess(t("repeatPosted").replace("{n}", rides.length));
      batch
        .commit()
        .then(() => {
          notifyOther("vehicle_new", rides[0].ref.id); // riders with a matching route alert
          metaTrack("PostRide", { rides: rides.length, vehicle: rides[0].ride.type }, true, "ride_" + rides[0].ref.id);
          if (notifSupported && notifPerm === "default") setNotifAsk("driver");
        })
        .catch(() => showError(t("errVehicleSave")));
    });

  const validateRiderForm = (f) => {
    const e = validateVehicleForm({ ...f, type: search.type, seats: String(f.seatsNeeded ?? ""), price: "1" });
    if (e.seats) { e.seatsNeeded = e.seats; delete e.seats; }
    delete e.price;
    return e;
  };
  const setRField = (key, value) => {
    setRform((prev) => ({ ...prev, [key]: value }));
    if (rErrors[key] || (key === "date" && rErrors.clock)) setRErrors((prev) => { const n = { ...prev }; delete n[key]; if (key === "date") delete n.clock; return n; });
  };

  const postRiderRequest = () =>
    withSync(async () => {
      const errs = validateRiderForm(rform);
      setRErrors(errs);
      if (Object.keys(errs).length) {
        showError(t("errFixForm"));
        const first = ["from", "to", "date", "clock", "seatsNeeded"].find((k) => errs[k]);
        setTimeout(() => document.getElementById("rf-" + first)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
        return;
      }
      const newPost = {
        riderName: name,
        riderId: user?.uid || null,
        riderPhone: myPhone || null,
        riderPhoto: user?.photoURL || null,
        from: rform.from,
        to: rform.to,
        time: formatDateTime(rform.date, rform.clock),
        timestamp: new Date(`${rform.date}T${rform.clock}`).getTime() || 0,
        mode,
        type: search.type,
        seatsNeeded: Number(rform.seatsNeeded) || 1,
        budget: Number(rform.budget) > 0 ? Math.round(Number(rform.budget)) : null,
        status: "open",
        ownerName: null,
      };
      setRiderPosts((prev) => [...prev, { id: "temp-" + Date.now(), ...newPost }]);
      setRform({ from: "", to: "", date: "", clock: "", seatsNeeded: 1, budget: "" });
      addDoc(collection(db, RIDER_POSTS_COLLECTION), newPost)
        .then((ref) => metaTrack("PostRideRequest", {}, true, "rreq_" + ref.id))
        .catch(() => {
          showError(t("errRequestSave"));
        });
      // Also watch this route, so the rider hears about new rides even without an offer
      createRouteAlert(newPost.from, newPost.to, newPost.type, true);
    });

  const startOffer = (post) => {
    setOfferFor(post);
    setOfferPriceInput(post.budget ? String(post.budget) : "");
    setOfferError("");
  };
  const confirmOffer = () => {
    const price = Number(offerPriceInput);
    if (!offerPriceInput || !Number.isFinite(price) || price < 1 || price > 10000) {
      setOfferError(t("errOfferPrice"));
      return;
    }
    const postId = offerFor.id;
    setOfferFor(null);
    offerRide(postId, Math.round(price));
  };
  const offerRide = (postId, offerPrice) => {
    const updates = { status: "matched", ownerName: name, ownerId: user?.uid || null, ownerPhone: myPhone || null, ownerPhoto: user?.photoURL || null, offerPrice: offerPrice || null };
    setRiderPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, ...updates } : p)));
    updateDoc(doc(db, RIDER_POSTS_COLLECTION, postId), updates)
      .then(() => notifyOther("offer", postId))
      .catch(() => {
        showError(t("errStatusSave"));
      });
  };

  const openChat = (requestId, otherName) => {
    setChatSeen((prev) => {
      const updated = { ...prev, [requestId]: Date.now() };
      localStorage.setItem("marghee-chat-seen", JSON.stringify(updated));
      return updated;
    });
    setActiveChat({ requestId, otherName });
  };

  const hasUnreadMessages = (requestId) =>
    messages.some((m) => m.requestId === requestId && m.senderName !== name && (m.createdAt || 0) > (chatSeen[requestId] || 0));

  const sendMessage = (presetText) => {
    const text = typeof presetText === "string" ? presetText : messageText;
    if (!text.trim() || !activeChat) return;
    const newMsg = {
      requestId: activeChat.requestId,
      senderName: name,
      senderId: user?.uid || null,
      text: text.trim(),
      createdAt: Date.now(),
    };
    setMessages((prev) => [...prev, { id: "temp-" + Date.now(), ...newMsg }]);
    if (typeof presetText !== "string") setMessageText("");
    addDoc(collection(db, MESSAGES_COLLECTION), newMsg)
      .then((ref) => notifyOther("message", ref.id))
      .catch(() => {
        showError(t("errMessageSend"));
      });
  };

  const cancelRequest = (id) => {
    const req = requests.find((r) => r.id === id);
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r)));
    updateDoc(doc(db, REQUESTS_COLLECTION, id), { status: "cancelled" })
      .then(() => notifyOther("request_update", id))
      .catch(() => {
        showError(t("errCancel"));
      });
    // Seats come back automatically: a cancelled booking no longer counts as taken.
  };

  // The owner's phone keeps each of their vehicles' saved "seats left" in line with the
  // bookings (only the owner may edit the vehicle record).
  useEffect(() => {
    if (!user || !dataLoaded || !requestsLoaded) return;
    vehicles.forEach((v) => {
      if (v.ownerId !== user.uid || !Number(v.totalSeats)) return;
      const raw = vehiclesRaw.find((x) => x.id === v.id);
      if (raw && Number(raw.seats) !== v.seats) {
        updateDoc(doc(db, VEHICLES_COLLECTION, v.id), { seats: v.seats }).catch(() => {});
      }
    });
  }, [vehicles, vehiclesRaw, user, dataLoaded, requestsLoaded]);

  const deleteVehicle = (id) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    deleteDoc(doc(db, VEHICLES_COLLECTION, id)).catch(() => {
      showError(t("errVehicleRemove"));
    });
  };

  const cancelRiderPost = (id) => {
    setRiderPosts((prev) => prev.filter((p) => p.id !== id));
    deleteDoc(doc(db, RIDER_POSTS_COLLECTION, id)).catch(() => {
      showError(t("errRequestCancel"));
    });
  };

  const isAdmin = !!(user && ADMIN_EMAILS.includes(user.email));

  // Someone opening /admin who isn't an admin goes Home instead of a blank page.
  useEffect(() => {
    if (!authLoading && screen === "admin" && !isAdmin) setScreen("landing");
  }, [authLoading, screen, isAdmin]);

  // Give every popup/menu its own Back step (phone Back button closes it first).
  const anyOverlayOpen = !!(
    showSidebar || activeChat || showReferralPoster || showShareModal || showFilterModal || activeReview ||
    viewingReviewsFor || showFeedbackModal || showPhoneModal || activeReport || showIOSHint || showLoginModal || showSafetyModal || showInstallHelp || offerFor
  );
  useEffect(() => {
    try {
      if (anyOverlayOpen && !overlayOpenRef.current) {
        window.history.pushState({ margshriOverlay: true }, "", window.location.pathname + window.location.search);
        overlayOpenRef.current = true;
      } else if (!anyOverlayOpen && overlayOpenRef.current) {
        overlayOpenRef.current = false;
        // Closed with ✕ / tap outside → remove the extra Back step we added.
        if (window.history.state && window.history.state.margshriOverlay) {
          skipPopRef.current = true;
          window.history.back();
        }
      }
    } catch {}
  }, [anyOverlayOpen]);
  const isBlocked = !!(user && blockedUsers.some((b) => b.id === user.email));

  const submitReport = () => {
    if (!activeReport || !reportText.trim()) return;
    const relatedReq = requests.find((r) => r.id === activeReport.requestId);
    let aboutPhone = null;
    if (relatedReq) {
      if (relatedReq.riderName === activeReport.aboutName) {
        aboutPhone = relatedReq.riderPhone || null;
      } else {
        const veh = vehicles.find((v) => v.id === relatedReq.vehicleId);
        aboutPhone = veh?.ownerPhone || null;
      }
    }
    const newReport = {
      reporterName: name,
      reporterId: user?.uid || null,
      reporterEmail: user?.email || null,
      reporterPhone: myPhone || null,
      aboutName: activeReport.aboutName,
      aboutPhone,
      requestId: activeReport.requestId || null,
      message: reportText.trim(),
      status: "open",
      resolutionNote: "",
      createdAt: Date.now(),
    };
    setComplaints((prev) => [...prev, { id: "temp-" + Date.now(), ...newReport }]);
    addDoc(collection(db, COMPLAINTS_COLLECTION), newReport).catch(() => {
      showError(t("errComplaintSave"));
    });
    setActiveReport(null);
    setReportText("");
  };

  const resolveComplaint = (id, note) => {
    setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status: "resolved", resolutionNote: note || "" } : c)));
    updateDoc(doc(db, COMPLAINTS_COLLECTION, id), { status: "resolved", resolutionNote: note || "" }).catch(() => {});
  };

  const blockUserByEmail = () => {
    if (!blockEmailInput.trim()) return;
    const email = blockEmailInput.trim().toLowerCase();
    setDoc(doc(db, BLOCKS_COLLECTION, email), { reason: blockReasonInput.trim() || "Koi reason nahi diya gaya", blockedAt: Date.now() }).catch(() => {
      showError(t("errBlock"));
    });
    setBlockEmailInput("");
    setBlockReasonInput("");
  };

  const unblockUser = (email) => {
    deleteDoc(doc(db, BLOCKS_COLLECTION, email)).catch(() => {});
  };

  const [settingsSaved, setSettingsSaved] = useState(false);

  // Keep the admin's editable draft in sync with the live settings doc
  useEffect(() => {
    if (settingsDraft === null) {
      setSettingsDraft({
        announcementActive: appSettings.announcementActive || false,
        announcementText: appSettings.announcementText || "",
        adsenseClientId: appSettings.adsenseClientId || "",
        adsenseSlotId: appSettings.adsenseSlotId || "",
        referralPrizeText: appSettings.referralPrizeText || "",
      });
    }
  }, [appSettings, settingsDraft]);
  const saveSettings = () => {
    if (!settingsDraft) return;
    setDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID), settingsDraft, { merge: true })
      .then(() => {
        setSettingsSaved(true);
        setTimeout(() => setSettingsSaved(false), 3000);
      })
      .catch(() => showError(t("errSettingsSave")));
  };

  const submitFeedback = () => {
    if (!feedbackText.trim()) return;
    const newFeedback = {
      userName: name || "Guest",
      userEmail: user?.email || null,
      message: feedbackText.trim(),
      createdAt: Date.now(),
    };
    setAppFeedback((prev) => [...prev, { id: "temp-" + Date.now(), ...newFeedback }]);
    addDoc(collection(db, APP_FEEDBACK_COLLECTION), newFeedback).catch(() => {
      showError(t("errFeedbackSave"));
    });
    setFeedbackText("");
    setShowFeedbackModal(false);
  };

  const deleteFeedback = (id) => {
    setAppFeedback((prev) => prev.filter((f) => f.id !== id));
    deleteDoc(doc(db, APP_FEEDBACK_COLLECTION, id)).catch(() => {});
  };

  const deleteRequestAdmin = (id) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    deleteDoc(doc(db, REQUESTS_COLLECTION, id)).catch(() => {
      showError(t("errBookingDelete"));
    });
  };

  const deleteComplaint = (id) => {
    setComplaints((prev) => prev.filter((c) => c.id !== id));
    deleteDoc(doc(db, COMPLAINTS_COLLECTION, id)).catch(() => {
      showError(t("errComplaintDelete"));
    });
  };

  const clearAllVehicles = () => {
    if (!window.confirm(`Sach mein saare ${vehicles.length} vehicles delete karne hain? Ye undo nahi ho sakta.`)) return;
    vehicles.forEach((v) => deleteDoc(doc(db, VEHICLES_COLLECTION, v.id)).catch(() => {}));
    setVehicles([]);
  };

  const clearAllBookings = () => {
    if (!window.confirm(`Sach mein saari ${requests.length} bookings delete karni hain? Ye undo nahi ho sakta.`)) return;
    requests.forEach((r) => deleteDoc(doc(db, REQUESTS_COLLECTION, r.id)).catch(() => {}));
    setRequests([]);
  };

  const clearAllComplaints = () => {
    if (!window.confirm(`Sach mein saari ${complaints.length} complaints delete karni hain? Ye undo nahi ho sakta.`)) return;
    complaints.forEach((c) => deleteDoc(doc(db, COMPLAINTS_COLLECTION, c.id)).catch(() => {}));
    setComplaints([]);
  };

  const submitReview = () => {
    if (!activeReview) return;
    const newReview = {
      requestId: activeReview.requestId,
      raterName: name,
      raterId: user?.uid || null,
      revieweeName: activeReview.revieweeName,
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: Date.now(),
    };
    setReviews((prev) => [...prev, { id: "temp-" + Date.now(), ...newReview }]);
    addDoc(collection(db, REVIEWS_COLLECTION), newReview).catch(() => {
      showError(t("errReviewSave"));
    });
    setActiveReview(null);
    setReviewRating(5);
    setReviewComment("");
  };

  const getAvgRating = (personName) => {
    const forPerson = reviews.filter((r) => r.revieweeName === personName);
    if (forPerson.length === 0) return null;
    const avg = forPerson.reduce((sum, r) => sum + (r.rating || 0), 0) / forPerson.length;
    return { avg: Math.round(avg * 10) / 10, count: forPerson.length };
  };

  const getReliability = (ownerName) => {
    const ownerVehicleIds = vehicles.filter((v) => v.owner === ownerName).map((v) => v.id);
    const finished = requests.filter((r) => ownerVehicleIds.includes(r.vehicleId) && (r.status === "completed" || r.status === "noshow"));
    if (finished.length === 0) return null;
    const completedCount = finished.filter((r) => r.status === "completed").length;
    return { pct: Math.round((completedCount / finished.length) * 100), total: finished.length };
  };

  const hasReviewed = (requestId) => reviews.some((r) => r.requestId === requestId && r.raterName === name);

  // ---- Booking classification: Upcoming / Waiting / Past / Cancelled ----
  const BOOKING_TABS = ["upcoming", "waiting", "past", "cancelled"];
  const rideInfoFor = (r) => {
    const v = vehicles.find((x) => x.id === r.vehicleId);
    const ts = Number(r.rideTimestamp || v?.timestamp || 0);
    return { v, ts, text: r.rideTime || v?.time || "" };
  };
  const formatRideTime = (ts, fallbackText) => {
    if (!ts) return fallbackText || t("dateNotSet");
    const d = new Date(ts);
    const locale = lang === "hi" ? "hi-IN" : "en-IN";
    const time = d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
    const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const dayDiff = Math.round((startOf(d) - startOf(new Date())) / 86400000);
    if (dayDiff === 0) return `${t("today")}, ${time}`;
    if (dayDiff === 1) return `${t("tomorrow")}, ${time}`;
    if (dayDiff === -1) return `${t("yesterday")}, ${time}`;
    return `${d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}, ${time}`;
  };
  const bookingCategory = (r) => {
    const { ts } = rideInfoFor(r);
    const passed = ts > 0 && ts < Date.now() - 60 * 60 * 1000; // 1 hour grace after departure
    if (r.status === "pending") return passed ? "cancelled" : "waiting";
    if (r.status === "accepted") return passed ? "past" : "upcoming";
    if (r.status === "completed" || r.status === "noshow") return "past";
    return "cancelled"; // cancelled, rejected
  };
  const STATUS_STYLE = {
    teal: { bg: "#E4F3EF", fg: "#1F6F63", Icon: Check },
    amber: { bg: "#FDF1DE", fg: "#8A5A08", Icon: Clock },
    navy: { bg: "#E6E9F0", fg: COLORS.night, Icon: Clock },
    coral: { bg: "#FBE9E7", fg: "#B23A2E", Icon: Ban },
    grey: { bg: "#EFEFEF", fg: "#5F6368", Icon: X },
  };
  const bookingStatus = (r, role) => {
    const cat = bookingCategory(r);
    if (r.status === "pending" && cat === "cancelled") return { label: t("stExpired"), tone: "grey" };
    if (r.status === "pending") return role === "owner" ? { label: t("stNewRequest"), tone: "amber" } : { label: t("stWaitingOwner"), tone: "amber" };
    if (r.status === "accepted" && cat === "past") return role === "owner" ? { label: t("stMarkDone"), tone: "navy" } : { label: t("stRidePassed"), tone: "navy" };
    if (r.status === "accepted") return { label: t("stConfirmed"), tone: "teal" };
    if (r.status === "completed") return { label: t("stCompleted"), tone: "teal" };
    if (r.status === "noshow") return { label: t("stNoShow"), tone: "coral" };
    if (r.status === "rejected") return role === "owner" ? { label: t("stDeclined"), tone: "grey" } : { label: t("stDeclinedByOwner"), tone: "grey" };
    return { label: t("stCancelled"), tone: "grey" };
  };
  const groupBookings = (list) => {
    const groups = { upcoming: [], waiting: [], past: [], cancelled: [] };
    list.forEach((r) => groups[bookingCategory(r)].push(r));
    const key = (r) => rideInfoFor(r).ts || r.createdAt || 0;
    groups.upcoming.sort((a, b) => (key(a) || 9e15) - (key(b) || 9e15));
    groups.waiting.sort((a, b) => (key(a) || 9e15) - (key(b) || 9e15));
    groups.past.sort((a, b) => key(b) - key(a));
    groups.cancelled.sort((a, b) => key(b) - key(a));
    return groups;
  };
  const pickTab = (chosen, groups) => chosen || BOOKING_TABS.find((k) => groups[k].length) || "upcoming";
  const tabLabel = { upcoming: "tabUpcoming", waiting: "tabWaiting", past: "tabPast", cancelled: "tabCancelled" };
  const emptyLabel = { upcoming: "emptyUpcoming", waiting: "emptyWaiting", past: "emptyPast", cancelled: "emptyCancelled" };
  const renderBookingTabs = (groups, activeTab, setTab, labels = tabLabel, keys = BOOKING_TABS) => (
    <div className={`grid ${keys.length === 3 ? "grid-cols-3" : "grid-cols-4"} gap-1 p-1 mb-3 rounded-xl`} style={{ background: "#F3EFE6" }} role="tablist">
      {keys.map((k) => {
        const on = activeTab === k;
        const count = groups[k].length;
        return (
          <button
            key={k}
            role="tab"
            aria-selected={on}
            onClick={() => setTab(k)}
            style={on ? { background: "white", color: COLORS.night, boxShadow: "0 1px 3px rgba(27,42,74,0.12)" } : { color: COLORS.muted }}
            className="rounded-lg py-2 px-1 text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5"
          >
            <span>{t(labels[k])}</span>
            <span
              style={on ? { background: k === "waiting" && count && keys === BOOKING_TABS ? COLORS.amber : COLORS.night, color: k === "waiting" && count && keys === BOOKING_TABS ? COLORS.night : "white" } : { background: "#E4DFD3", color: COLORS.muted }}
              className="min-w-[20px] h-5 px-1.5 rounded-full text-[11px] leading-5 text-center"
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
  // Shared card frame: status + date on top, route in the middle, details and actions below.
  const renderBookingCard = (r, role, { person, personPhoto, rating, onRating, actions, extra, status, rideTs, rideText, isMuted }) => {
    const st = status || bookingStatus(r, role);
    const tone = STATUS_STYLE[st.tone];
    const info = rideTs !== undefined ? { v: null, ts: rideTs, text: rideText } : rideInfoFor(r);
    const { v, ts, text } = info;
    const seats = Number(r.seats) || 1;
    const VIcon = VEHICLE_META[r.type || v?.type]?.icon || Car;
    const muted = isMuted !== undefined ? isMuted : bookingCategory(r) === "cancelled";
    return (
      <div key={r.id} style={{ borderColor: COLORS.line, opacity: muted ? 0.78 : 1 }} className="bg-white border shadow-sm rounded-2xl overflow-hidden">
        <div style={{ background: tone.bg }} className="flex items-center justify-between gap-2 px-4 py-2">
          <span style={{ color: tone.fg }} className="flex items-center gap-1.5 text-xs font-bold">
            <tone.Icon size={13} /> {st.label}
          </span>
          <span style={{ color: tone.fg }} className="flex items-center gap-1 text-xs font-semibold">
            <Clock size={12} /> {formatRideTime(ts, text)}
          </span>
        </div>
        <div className="px-4 pt-3 pb-3">
          <div className="flex items-start gap-3">
            <div style={{ background: "#F3EFE6" }} className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
              <VIcon size={17} color={COLORS.night} />
            </div>
            <div className="min-w-0 flex-1">
              <p style={{ color: COLORS.night, textDecoration: muted ? "line-through" : "none" }} className="text-sm font-bold leading-snug break-words">
                {r.from} <ArrowRight size={13} className="inline -mt-0.5" /> {r.to}
              </p>
              <p style={{ color: COLORS.muted }} className="text-xs mt-0.5 flex items-center gap-1 flex-wrap">
                <span>{role === "owner" ? t("withRider") : t("withOwner")}:</span>
                <span style={{ color: COLORS.charcoal }} className="font-semibold inline-flex items-center gap-1">
                  {personPhoto && <img src={personPhoto} alt="" className="w-4 h-4 rounded-full object-cover" />}
                  {person || <span style={{ color: COLORS.muted }} className="font-normal italic">{t("notYet")}</span>}
                </span>
                {rating && (
                  <button onClick={onRating} className="inline-flex items-center gap-0.5">
                    <Star size={11} fill={COLORS.amber} color={COLORS.amber} /> {rating}
                  </button>
                )}
              </p>
            </div>
          </div>
          <div style={{ borderColor: COLORS.line }} className="flex items-center justify-between gap-2 mt-3 pt-3 border-t flex-wrap">
            <div className="text-xs" style={{ color: COLORS.muted }}>
              <span style={{ color: COLORS.charcoal }} className="font-semibold">{seats} {seats > 1 ? t("seatMany") : t("seatOne")}</span>
              {r.fare != null && (
                <>
                  {" · "}
                  <span style={{ color: COLORS.charcoal }} className="font-semibold">₹{r.fare}</span> {t("perSeat")}
                  {r.listedFare != null && r.fare !== r.listedFare && (
                    <span style={{ color: "#B4700C" }} className="font-semibold"> ({t("listedWas")} ₹{r.listedFare})</span>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-end">{actions}</div>
          </div>
          {extra}
        </div>
      </div>
    );
  };

  const myVehicleIds = vehicles.filter((v) => v.owner === name).map((v) => v.id);
  const incoming = requests.filter((r) => myVehicleIds.includes(r.vehicleId));
  const incomingActive = incoming.filter((r) => ["pending", "accepted"].includes(r.status));
  const incomingHistory = incoming.filter((r) => ["completed", "rejected", "cancelled", "noshow"].includes(r.status));
  const totalEarnings = incoming
    .filter((r) => r.status === "completed")
    .reduce((sum, r) => sum + (r.fare || 0) * (r.seats || 1), 0);
  const myRequests = requests.filter((r) => r.riderName === name);
  const myRequestsActive = myRequests.filter((r) => ["pending", "accepted"].includes(r.status));
  const myRequestsHistory = myRequests.filter((r) => ["completed", "rejected", "cancelled", "noshow"].includes(r.status));
  const myRiderPosts = riderPosts.filter((p) => p.riderName === name);
  // Owner side: only rides still to come (1 h grace), never your own requests, nearest first.
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayMatches = (ts) => {
    if (ownerFilter.day === "all") return true;
    if (!ts) return false;
    const today = startOfDay(new Date());
    const day = startOfDay(new Date(ts));
    if (ownerFilter.day === "today") return day === today;
    if (ownerFilter.day === "tomorrow") return day === today + 86400000;
    return day >= today && day < today + 7 * 86400000;
  };
  const textMatches = (value, q) => !q.trim() || matchLevel(q, value) > 0;
  const openRiderPostsForOwner = riderPosts
    .filter(
      (p) =>
        p.mode === mode &&
        p.riderName !== name &&
        (p.status === "open" || (p.status === "matched" && p.ownerId && p.ownerId === user?.uid)) &&
        (!p.timestamp || p.timestamp >= Date.now() - 60 * 60 * 1000) &&
        textMatches(p.from, ownerFilter.from) &&
        textMatches(p.to, ownerFilter.to) &&
        dayMatches(p.timestamp)
    )
    .sort((a, b) => (a.timestamp || 9e15) - (b.timestamp || 9e15));
  const activeTagFilters = Object.entries(filterTags).filter(([, v]) => v).map(([k]) => k);
  const getTimeOfDay = (timestamp) => {
    if (!timestamp) return null;
    const hour = new Date(timestamp).getHours();
    if (hour >= 5 && hour < 12) return "morning";
    if (hour >= 12 && hour < 17) return "afternoon";
    if (hour >= 17 && hour < 21) return "evening";
    return "night";
  };

  // Rider search: date filter (All / Today / Tomorrow / a picked date).
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const rideDayMatches = (ts) => {
    if (rideDay === "all") return true;
    if (!ts) return false;
    const d = ymd(new Date(ts));
    if (rideDay === "today") return d === ymd(new Date());
    if (rideDay === "tomorrow") return d === ymd(new Date(Date.now() + 86400000));
    return d === rideDay;
  };
  const pickedDayLabel = /^\d{4}-\d{2}-\d{2}$/.test(rideDay)
    ? new Date(rideDay + "T00:00").toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", weekday: "short" })
    : null;

  // Exact matches first; rides from a nearby pickup/drop (same small area) after them.
  const nearbyIds = new Set();
  const filteredVehicles = vehicles
    .filter((v) => {
      if (!(
        v.mode === mode &&
        v.type === search.type &&
        (!user || v.ownerId !== user.uid) &&
        v.seats > 0 &&
        (!v.timestamp || v.timestamp >= Date.now()) &&
        activeTagFilters.every((tag) => v.tags && v.tags[tag]) &&
        (!timeOfDayFilter || getTimeOfDay(v.timestamp) === timeOfDayFilter) &&
        rideDayMatches(v.timestamp)
      )) return false;
      const lf = matchLevel(search.from, v.from);
      if (!lf) return false;
      const lt = Math.max(matchLevel(search.to, v.to), ...(v.stops || []).map((st) => matchLevel(search.to, st && st.name)));
      if (!lt) return false;
      if (lf === 1 || lt === 1) nearbyIds.add(v.id);
      return true;
    })
    .sort((a, b) => {
      const na = nearbyIds.has(a.id), nb = nearbyIds.has(b.id);
      if (na !== nb) return na ? 1 : -1;
      if (sortBy === "price") return (a.price || 0) - (b.price || 0);
      if (sortBy === "rating") {
        const ra = getAvgRating(a.owner)?.avg || 0;
        const rb = getAvgRating(b.owner)?.avg || 0;
        return rb - ra;
      }
      return (a.timestamp || 0) - (b.timestamp || 0);
    });
  const sharedVehicle = sharedVehicleId ? vehicles.find((v) => v.id === sharedVehicleId) : null;
  const sharedVehicleOpen = !!sharedVehicle && sharedVehicle.seats > 0 && (!sharedVehicle.timestamp || sharedVehicle.timestamp >= Date.now());
  if (sharedVehicleOpen) {
    const i = filteredVehicles.findIndex((v) => v.id === sharedVehicle.id);
    if (i !== 0) {
      if (i > 0) filteredVehicles.splice(i, 1);
      filteredVehicles.unshift(sharedVehicle);
    }
  }

  const sharedHandledRef = React.useRef(false);
  useEffect(() => {
    if (!sharedVehicleId || sharedHandledRef.current) return;
    if (sharedVehicleOpen) {
      sharedHandledRef.current = true;
      if (sharedVehicle.mode && sharedVehicle.mode !== mode) setMode(sharedVehicle.mode);
      if (sharedVehicle.type && sharedVehicle.type !== search.type) setSearch((s) => ({ ...s, type: sharedVehicle.type }));
      setTimeout(() => document.getElementById("veh-" + sharedVehicle.id)?.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
    } else if (vehiclesFromServer) {
      sharedHandledRef.current = true;
      showError(t("sharedRideGone"));
      setSharedVehicleId(null);
    }
  }, [sharedVehicleId, sharedVehicleOpen, vehiclesFromServer]);

  const Logo = () => (
    <button onClick={() => setScreen("landing")} className="flex items-center gap-2">
      <div style={{ background: COLORS.amber }} className="w-8 h-8 rounded-lg flex items-center justify-center">
        <MapPin size={18} color={COLORS.night} strokeWidth={2.5} />
      </div>
      <span style={{ color: COLORS.night, letterSpacing: "-0.02em" }} className="text-xl font-bold">
        Margshri
      </span>
      <span style={{ background: COLORS.amber, color: COLORS.night }} className="text-[10px] font-bold px-1.5 py-0.5 rounded-full">
        शुभारंभ
      </span>
    </button>
  );

  const ModeToggle = () => (
    <div style={{ background: "#EFEAE0" }} className="inline-flex rounded-full p-1">
      {["local", "long"].map((m) => (
        <button
          key={m}
          onClick={() => setMode(m)}
          style={mode === m ? { background: COLORS.night, color: "white" } : { color: COLORS.muted }}
          className="px-4 py-1.5 rounded-full text-sm font-semibold transition-colors"
        >
          {m === "local" ? t("local") : t("longDistance")}
        </button>
      ))}
    </div>
  );

  if (authLoading && screen !== "landing") {
    return (
      <div style={{ background: COLORS.sand, minHeight: "100dvh" }} className="w-full flex items-center justify-center">
        <Loader2 size={24} className="animate-spin" color={COLORS.muted} />
      </div>
    );
  }

  if (isBlocked) {
    const myBlock = blockedUsers.find((b) => b.id === user.email);
    return (
      <div style={{ background: COLORS.sand, minHeight: "100dvh" }} className="w-full flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <Ban size={40} color={COLORS.coral} className="mx-auto mb-3" />
          <p style={{ color: COLORS.night }} className="text-lg font-bold mb-2">{t("youAreBlocked")}</p>
          <p style={{ color: COLORS.muted }} className="text-sm mb-4">{t("reasonLabel")} {myBlock?.reason || t("reasonNotGiven")}</p>
          <button onClick={logOut} style={{ background: COLORS.night, color: "white" }} className="rounded-lg px-5 py-2.5 text-sm font-bold">
            {t("signOut")}
          </button>
        </div>
      </div>
    );
  }

  // Modals that must work on every screen, including the landing page.
  const renderGlobalModals = () => (
    <>
      {showInstallHelp && (() => {
        const ua = navigator.userAgent || "";
        const inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|Snapchat|LinkedInApp|MicroMessenger|; wv\)/i.test(ua);
        const ios = /iphone|ipad|ipod/i.test(ua);
        const android = /android/i.test(ua);
        const steps = ios
          ? [{ icon: Share, text: t("iosStep2") }, { icon: PlusSquare, text: t("iosStep3") }]
          : android
          ? [{ icon: MoreVertical, text: t("andStep2") }, { icon: PlusSquare, text: t("andStep3") }]
          : [{ icon: Download, text: t("pcStep2") }, { icon: Laptop, text: t("pcStep3") }];
        return (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.5)" }} onClick={() => setShowInstallHelp(false)}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5 shadow-xl">
              <div className="flex items-start justify-between gap-3 mb-4">
                <p style={{ color: COLORS.night }} className="text-base font-bold">{t("installHelpTitle")}</p>
                <button onClick={() => setShowInstallHelp(false)} style={{ color: COLORS.muted }} aria-label="close"><X size={18} /></button>
              </div>
              {inApp ? (
                <p style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed mb-4">{t("installHelpInapp")}</p>
              ) : (
                <div className="space-y-3 mb-4">
                  {steps.map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div style={{ background: COLORS.amber, color: COLORS.night }} className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm shrink-0">{i + 1}</div>
                      <div style={{ background: "white", borderColor: COLORS.line }} className="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0">
                        <step.icon size={15} color={COLORS.night} />
                      </div>
                      <p style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed pt-0.5">{step.text}</p>
                    </div>
                  ))}
                </div>
              )}
              <p style={{ color: COLORS.muted }} className="text-xs leading-relaxed mb-3">{t("installHelpNote")}</p>
              {!user && (
                <button
                  onClick={() => { setShowInstallHelp(false); signInWithGoogle(); }}
                  style={{ background: COLORS.amber, color: COLORS.night }}
                  className="w-full rounded-xl py-3 text-sm font-bold"
                >
                  {t("installHelpLogin")}
                </button>
              )}
            </div>
          </div>
        );
      })()}
      {screen === "landing" && errorMsg && (
        <div className="fixed left-0 right-0 top-0 flex justify-center px-4 pt-3" style={{ zIndex: 80 }}>
          <div style={{ background: "#FBE9E7", color: COLORS.coral, borderColor: "#F5C6BF" }} className="max-w-md w-full border rounded-xl shadow-md flex items-start gap-2 px-4 py-3 text-sm font-semibold">
            <span className="flex-1">{errorMsg}</span>
            <button onClick={() => setErrorMsg("")} style={{ color: COLORS.coral }} aria-label="close"><X size={16} /></button>
          </div>
        </div>
      )}
      {loginBusy && !user && (
        <div className="fixed inset-0 flex flex-col items-center justify-center gap-3" style={{ background: "rgba(250,246,239,0.92)", zIndex: 70 }}>
          <Loader2 size={28} className="animate-spin" color={COLORS.night} />
          <p style={{ color: COLORS.night }} className="text-sm font-bold">{t("loginBusy")}</p>
        </div>
      )}
      {showLoginModal && !user && (
        <div className="fixed inset-0 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.6)", zIndex: 65 }} onClick={() => loginStage !== "finishing" && setShowLoginModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p style={{ color: COLORS.night }} className="text-base font-bold">
                  {loginStage === "sent" ? t("loginSentTitle") : loginStage === "confirm" ? t("loginConfirmTitle") : loginStage === "inapp" ? t("inappTitle") : loginStage === "applogin" ? t("appLoginTitle") : t("loginTitle")}
                </p>
                {loginStage === "choose" && <p style={{ color: COLORS.muted }} className="text-xs mt-0.5">{t("loginSub")}</p>}
              </div>
              {loginStage !== "finishing" && (
                <button onClick={() => setShowLoginModal(false)} style={{ color: COLORS.muted }} aria-label="close"><X size={18} /></button>
              )}
            </div>

            {loginStage === "applogin" && (
              <>
                <p style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed mb-3">{t("appLoginText")}</p>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendEmailLoginLink()}
                  placeholder={t("loginEmailPlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none bg-white mb-2"
                />
                <button
                  onClick={sendEmailLoginLink}
                  style={{ background: COLORS.amber, color: COLORS.night }}
                  className="w-full rounded-xl py-3 text-sm font-bold"
                >
                  {t("loginSendLink")}
                </button>
                <div className="flex items-center gap-3 my-3">
                  <div style={{ background: COLORS.line }} className="h-px flex-1" />
                  <span style={{ color: COLORS.muted }} className="text-xs">{t("appLoginOr")}</span>
                  <div style={{ background: COLORS.line }} className="h-px flex-1" />
                </div>
                <a
                  href={`intent://${window.location.host}/?login=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(window.location.origin + "/?login=1")};end`}
                  style={{ borderColor: COLORS.line, color: COLORS.night, background: "white" }}
                  className="w-full border rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Globe size={15} /> {t("appLoginBtn")}
                </a>
                {oneTapReason && (
                  <p style={{ color: COLORS.muted }} className="text-[10px] text-center mt-3">Google: {oneTapReason}</p>
                )}
              </>
            )}

            {loginStage === "inapp" && (
              <>
                <p style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed mb-4">{isIOSDevice() ? t("inappTextIos") : t("inappText")}</p>
                {!isIOSDevice() && (
                  <a
                    href={chromeIntentUrl()}
                    style={{ background: COLORS.night, color: "white" }}
                    className="w-full rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2 mb-2"
                  >
                    <Globe size={16} /> {t("inappOpenChrome")}
                  </a>
                )}
                <button
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(window.location.href); } catch {}
                    setInappCopied(true);
                  }}
                  style={{ borderColor: COLORS.line, color: inappCopied ? COLORS.teal : COLORS.night, background: "white" }}
                  className="w-full border rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-2"
                >
                  {inappCopied ? <Check size={15} /> : <Copy size={15} />} {inappCopied ? t("inappCopied") : t("inappCopy")}
                </button>
                <button onClick={() => { setLoginStage("email"); setLoginErr(""); }} style={{ color: COLORS.muted }} className="w-full text-xs underline mt-4">
                  {t("loginEmailInstead")}
                </button>
              </>
            )}

            {loginStage === "finishing" && (
              <div className="flex justify-center py-6"><Loader2 size={26} className="animate-spin" color={COLORS.night} /></div>
            )}

            {(loginStage === "choose" || loginStage === "sending" || loginStage === "email") && (
              <>
                {loginStage === "choose" && (<>
                <button
                  onClick={() => { setShowLoginModal(false); signInWithGoogle(); }}
                  style={{ background: "white", borderColor: COLORS.line, color: COLORS.charcoal }}
                  className="w-full border rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
                >
                  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                  {t("continueGoogle")}
                </button>

                <div className="flex items-center gap-3 my-4">
                  <div style={{ background: COLORS.line }} className="h-px flex-1" />
                  <span style={{ color: COLORS.muted }} className="text-xs">{t("loginOr")}</span>
                  <div style={{ background: COLORS.line }} className="h-px flex-1" />
                </div>
                </>)}

                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoFocus={loginStage === "email"}
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendEmailLoginLink()}
                  placeholder={t("loginEmailPlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none bg-white mb-2"
                />
                <button
                  onClick={sendEmailLoginLink}
                  disabled={loginStage === "sending"}
                  style={{ background: COLORS.amber, color: COLORS.night, opacity: loginStage === "sending" ? 0.7 : 1 }}
                  className="w-full rounded-lg py-2.5 text-sm font-bold flex items-center justify-center gap-2"
                >
                  {loginStage === "sending" && <Loader2 size={15} className="animate-spin" />}
                  {loginStage === "sending" ? t("loginSending") : t("loginSendLink")}
                </button>
              </>
            )}

            {loginStage === "sent" && (
              <>
                <p style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed mb-4">
                  ✉️ {t("loginSentText").replace("{email}", loginEmail.trim().toLowerCase())}
                </p>
                <button onClick={() => { setLoginStage("email"); setLoginErr(""); }} style={{ color: COLORS.teal }} className="text-xs font-semibold underline">
                  {t("loginUseDifferent")}
                </button>
              </>
            )}

            {loginStage === "confirm" && (
              <>
                <p style={{ color: COLORS.muted }} className="text-xs leading-relaxed mb-3">{t("loginConfirmText")}</p>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={t("loginEmailPlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none bg-white mb-2"
                />
                <button
                  onClick={() => finishEmailLogin(loginEmail.trim().toLowerCase())}
                  style={{ background: COLORS.amber, color: COLORS.night }}
                  className="w-full rounded-lg py-2.5 text-sm font-bold"
                >
                  {t("loginConfirmBtn")}
                </button>
              </>
            )}

            {loginErr && <p style={{ color: COLORS.coral }} className="text-xs font-semibold mt-3">{loginErr}</p>}
          </div>
        </div>
      )}

      {showReferralPoster && myReferralCode && (() => {
        const board = buildBoard(monthStart).slice(0, 5);
        const prize = (appSettings.referralPrizeText || "").trim();
        const pct = nextTier ? Math.round((myReferralCount / nextTier.min) * 100) : 100;
        return (
          <div className="fixed inset-0 flex items-center justify-center p-4" style={{ background: "rgba(27,42,74,0.6)", zIndex: 55 }} onClick={() => setShowReferralPoster(false)}>
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl max-h-[92dvh] overflow-y-auto" style={{ background: COLORS.sand }}>
              {/* head: thanks + the need */}
              <div style={{ background: COLORS.night }} className="relative px-6 pt-6 pb-6">
                <button onClick={() => setShowReferralPoster(false)} style={{ color: "rgba(255,255,255,0.7)" }} className="absolute top-4 right-4" aria-label="close">
                  <X size={20} />
                </button>
                <div className="flex items-center gap-2 mb-3">
                  <div style={{ background: COLORS.amber }} className="w-9 h-9 rounded-xl flex items-center justify-center">
                    <HeartHandshake size={20} color={COLORS.night} />
                  </div>
                  <p style={{ color: COLORS.amber }} className="text-sm font-bold">
                    {inviteFirstName ? t("refThanksName").replace("{name}", inviteFirstName) : t("refThanks")}
                  </p>
                </div>
                <p style={{ color: "white" }} className="text-[22px] font-extrabold leading-tight">{t("refPosterTitle")}</p>
                <p style={{ color: "rgba(255,255,255,0.78)" }} className="text-sm mt-2 leading-relaxed">{t("refPosterSub")}</p>
              </div>

              <div className="px-5 pb-5 pt-4">
                {/* the personal card that will be shared */}
                <div style={{ background: "white", borderColor: COLORS.line }} className="border rounded-2xl p-2 shadow-sm">
                  {inviteCardUrl ? (
                    <img src={inviteCardUrl} alt={t("refCardAlt")} className="w-full rounded-xl block" />
                  ) : (
                    <div className="w-full rounded-xl flex items-center justify-center" style={{ aspectRatio: "4 / 5", background: "#F1ECE2" }}>
                      <Loader2 size={22} color={COLORS.muted} className="animate-spin" />
                    </div>
                  )}
                </div>
                <p style={{ color: COLORS.muted }} className="text-[11px] text-center mt-1.5">{t("refCardNote")}</p>

                <button
                  onClick={shareInviteCard}
                  disabled={!inviteCardUrl || cardSharing}
                  style={{ background: COLORS.night, color: "white" }}
                  className="w-full rounded-xl py-3 font-bold text-sm mt-3 flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
                >
                  <Share size={16} /> {t("refShareCard")}
                </button>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => { setShowReferralPoster(false); shareApp(); }}
                    style={{ borderColor: COLORS.line, color: COLORS.night, background: "white" }}
                    className="flex-1 border rounded-xl py-2.5 text-xs font-bold"
                  >
                    {t("refShareLinkOnly")}
                  </button>
                  <button
                    onClick={copyReferralCode}
                    style={{ borderColor: COLORS.line, color: codeCopied ? COLORS.teal : COLORS.night, background: "white" }}
                    className="flex-1 border rounded-xl py-2.5 text-xs font-bold flex items-center justify-center gap-1"
                  >
                    {codeCopied ? <Check size={13} /> : <Copy size={13} />} {codeCopied ? t("refCopied") : `${myReferralCode}`}
                  </button>
                </div>

                {/* appreciation: what they have already done */}
                <div style={{ background: "white", borderColor: COLORS.line }} className="border rounded-2xl mt-4 px-4 py-3">
                  <div className="flex items-baseline gap-2">
                    <span style={{ color: COLORS.night }} className="text-3xl font-extrabold">{myReferralCount}</span>
                    <span style={{ color: COLORS.charcoal }} className="text-sm">{t("refJoined")}</span>
                  </div>
                  <p style={{ color: COLORS.charcoal }} className="text-xs mt-1 leading-snug">
                    {myReferralCount > 0 ? t("refImpactThanks") : t("refImpactFirst")}
                  </p>
                  <div style={{ background: "#E9E2D3" }} className="h-2 rounded-full mt-3 overflow-hidden">
                    <div style={{ width: `${Math.max(4, pct)}%`, background: COLORS.teal }} className="h-full rounded-full" />
                  </div>
                  <p style={{ color: COLORS.muted }} className="text-[11px] mt-1.5">
                    {nextTier
                      ? t("refNext").replace("{n}", String(nextTier.min - myReferralCount)).replace("{badge}", `${nextTier.emoji} ${t(nextTier.key)}`)
                      : t("refMaxed")}
                  </p>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {REFERRAL_TIERS.map((tier) => {
                      const got = myReferralCount >= tier.min;
                      return (
                        <div
                          key={tier.key}
                          style={{ background: got ? "#FDF1DE" : "#FAF8F3", borderColor: got ? COLORS.amber : COLORS.line, opacity: got ? 1 : 0.7 }}
                          className="border rounded-xl px-1.5 py-2 text-center"
                        >
                          <div className="text-xl leading-none">{tier.emoji}</div>
                          <p style={{ color: COLORS.night }} className="text-[10px] font-bold mt-1 leading-tight">{t(tier.key)}</p>
                          <p style={{ color: COLORS.muted }} className="text-[10px]">{t("refTierPeople").replace("{n}", tier.min)}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* community, not competition */}
                {board.length > 0 && (
                  <div style={{ background: "white", borderColor: COLORS.line }} className="border rounded-2xl mt-3 px-4 py-3">
                    <p style={{ color: COLORS.night }} className="text-xs font-bold flex items-center gap-1.5 mb-2">
                      <HeartHandshake size={14} color={COLORS.teal} /> {t("refLeaderboard")}
                    </p>
                    <div className="space-y-1.5">
                      {board.map((row) => (
                        <div key={row.code} className="flex items-center gap-2 text-sm">
                          <span style={{ color: COLORS.charcoal, fontWeight: row.code === myReferralCode ? 700 : 500 }} className="flex-1 truncate">
                            {row.name}{row.code === myReferralCode ? ` (${t("refYou")})` : ""}
                          </span>
                          <span style={{ color: COLORS.muted }} className="text-xs">{t("refHelpedN").replace("{n}", row.count)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {prize && (
                  <p style={{ color: COLORS.muted }} className="text-[11px] text-center mt-3 leading-snug">
                    {t("refSmallThanks")} {prize}
                  </p>
                )}

                <button onClick={() => setShowReferralPoster(false)} style={{ color: COLORS.muted }} className="w-full py-2.5 text-sm font-semibold mt-1">
                  {t("refLater")}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {notifAsk && (
        <div className="fixed inset-0 flex items-center justify-center p-4" style={{ background: "rgba(27,42,74,0.55)", zIndex: 59 }}>
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-5 text-center">
            <div className="text-4xl">🔔</div>
            <p style={{ color: COLORS.night }} className="text-lg font-extrabold mt-2 leading-tight">{notifAsk === "driver" ? t("notifAskDriverTitle") : t("notifAskRiderTitle")}</p>
            <p style={{ color: COLORS.charcoal }} className="text-sm mt-2 leading-snug">{notifAsk === "driver" ? t("notifAskDriverBody") : t("notifAskRiderBody")}</p>
            <button
              onClick={async () => { const perm = await enableNotifications(); setNotifAsk(""); if (perm === "granted") setTimeout(() => sendTestNotif(), 800); }}
              style={{ background: COLORS.night, color: "white" }}
              className="w-full rounded-xl py-3 font-bold text-sm mt-4"
            >
              {t("notifAskYes")}
            </button>
            <button onClick={() => setNotifAsk("")} style={{ color: COLORS.muted }} className="w-full py-2 text-sm font-semibold mt-1">{t("notifLater")}</button>
          </div>
        </div>
      )}
      {bookingAlert && (() => {
        const r = bookingAlert.req;
        const veh = vehicles.find((v) => v.id === r.vehicleId);
        const isDriver = bookingAlert.kind === "driver" || bookingAlert.kind === "driverPending";
        const isPendingList = bookingAlert.kind === "driverPending";
        const ok = bookingAlert.kind === "riderOk";
        const tone = isDriver ? COLORS.amber : ok ? COLORS.teal : COLORS.coral;
        return (
          <div className="fixed inset-0 flex items-center justify-center p-4" style={{ background: "rgba(27,42,74,0.55)", zIndex: 60 }}>
            <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">
              <div style={{ background: tone }} className="px-5 py-4 flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-2xl shrink-0">{isDriver ? "🔔" : ok ? "✅" : "😕"}</div>
                <p style={{ color: isDriver ? COLORS.night : "white" }} className="text-lg font-extrabold leading-tight">
                  {isPendingList ? t("baWaiting").replace("{n}", bookingAlert.count) : isDriver ? (r.status === "accepted" ? t("baNewBooking") : t("baNewRequest")) : ok ? t("baConfirmed") : t("baDeclined")}
                </p>
              </div>
              <div className="px-5 py-4 space-y-1.5">
                <p style={{ color: COLORS.night }} className="text-sm font-bold">{r.from} → {r.to}</p>
                <p style={{ color: COLORS.charcoal }} className="text-sm">
                  {isDriver ? `${r.riderName || ""} · ` : `${r.owner || veh?.owner || ""} · `}
                  {r.seats || 1} {t("baSeats")}{r.fare ? ` · ₹${r.fare}` : ""}
                </p>
                {(r.rideTime || veh?.time) && <p style={{ color: COLORS.muted }} className="text-xs">🕒 {r.rideTime || veh?.time}</p>}
                <p style={{ color: COLORS.charcoal }} className="text-xs leading-snug pt-1">
                  {isDriver ? (r.status === "accepted" ? t("baDriverInstantHint") : t("baDriverHint")) : ok ? t("baRiderOkHint") : t("baRiderNoHint")}
                </p>
              </div>
              <div className="px-5 pb-5 flex flex-col gap-2">
                {isDriver && (
                  <button onClick={() => { setBookingAlert(null); setScreen("owner"); }} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-xl py-3 font-bold text-sm">
                    {r.status === "accepted" ? t("baSeeBooking") : t("baOpenAccept")}
                  </button>
                )}
                {ok && veh?.ownerPhone && (
                  <a href={`tel:${veh.ownerPhone}`} onClick={() => setBookingAlert(null)} style={{ background: COLORS.teal, color: "white" }} className="w-full rounded-xl py-3 font-bold text-sm text-center">
                    📞 {t("baCallDriver")}
                  </a>
                )}
                {ok && (
                  <button onClick={() => { setBookingAlert(null); setScreen("rider"); }} style={{ borderColor: COLORS.line, color: COLORS.night }} className="w-full rounded-xl py-2.5 font-bold text-sm border">
                    {t("baMyBookings")}
                  </button>
                )}
                {bookingAlert.kind === "riderNo" && (
                  <button onClick={() => { setBookingAlert(null); setScreen("rider"); }} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-xl py-3 font-bold text-sm">
                    {t("baFindOther")}
                  </button>
                )}
                <button onClick={() => setBookingAlert(null)} style={{ color: COLORS.muted }} className="w-full py-2 text-sm font-semibold">
                  {t("baClose")}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {needsOnboarding && (
        <div className="fixed inset-0 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.6)", zIndex: 60 }}>
          <div style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5 shadow-xl">
            <p style={{ color: COLORS.night }} className="text-base font-bold mb-1">{t("onbTitle")}</p>
            <p style={{ color: COLORS.muted }} className="text-xs mb-4 leading-relaxed">{t("onbSub")}</p>

            {needsName && (
              <>
                <label style={{ color: COLORS.night }} className="text-xs font-bold block mb-1">{t("onbNameLabel")} *</label>
                <input
                  type="text"
                  autoComplete="name"
                  value={onbName}
                  onChange={(e) => setOnbName(e.target.value)}
                  placeholder={t("onbNamePlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none mb-3 bg-white"
                />
              </>
            )}

            {!myPhone && (<>
            <label style={{ color: COLORS.night }} className="text-xs font-bold block mb-1">{t("onbPhoneLabel")} *</label>
            <div style={{ borderColor: COLORS.line, background: "white" }} className="flex items-center border rounded-lg mb-3 overflow-hidden">
              <span style={{ color: COLORS.muted, borderColor: COLORS.line }} className="px-3 py-2.5 text-sm border-r">+91</span>
              <input
                type="tel"
                inputMode="numeric"
                value={onbPhone}
                onChange={(e) => setOnbPhone(e.target.value)}
                placeholder="98765 43210"
                className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent"
              />
            </div>
            </>)}

            {canAddReferral && !onbShowRef && (
              <button type="button" onClick={() => setOnbShowRef(true)} style={{ color: COLORS.teal }} className="text-xs font-semibold underline mb-3 block">
                {t("onbHaveCode")}
              </button>
            )}
            {canAddReferral && onbShowRef && (
              <>
                <label style={{ color: COLORS.night }} className="text-xs font-bold block mb-1">{t("onbRefLabel")}</label>
                <input
                  type="text"
                  value={onbRef}
                  onChange={(e) => setOnbRef(e.target.value.toUpperCase())}
                  placeholder={t("onbRefPlaceholder")}
                  style={{ borderColor: COLORS.line, letterSpacing: "0.08em" }}
                  className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none mb-3 bg-white font-mono"
                />
              </>
            )}

            {!safetyAcknowledged && (
              <div className="mb-3">
                <p style={{ color: COLORS.muted }} className="text-[11px] leading-relaxed">
                  🛡️ {t("onbAgree")}{" "}
                <button type="button" onClick={() => setOnbShowRules((v) => !v)} style={{ color: COLORS.teal }} className="font-semibold underline">
                  {t("onbAgreeRead")}
                </button>
                </p>
                {onbShowRules && (
                  <ul style={{ color: COLORS.charcoal, background: "white", borderColor: COLORS.line }} className="text-xs list-disc pl-6 pr-3 py-2 mt-2 space-y-1 border rounded-lg max-h-40 overflow-y-auto">
                    <li>{t("safetyIntro")}</li>
                    <li>{t("safetyPoint1")}</li>
                    <li>{t("safetyPoint2")}</li>
                    <li>{t("safetyPoint3")}</li>
                    <li>{t("safetyPoint4")}</li>
                    <li>{t("safetyPoint5")}</li>
                    <li>{t("safetyAgeNote")}</li>
                  </ul>
                )}
              </div>
            )}

            {onbError && <p style={{ color: COLORS.coral }} className="text-xs font-semibold mb-3">{onbError}</p>}

            <button
              onClick={saveOnboarding}
              disabled={onbSaving}
              style={{ background: COLORS.amber, color: COLORS.night, opacity: onbSaving ? 0.7 : 1 }}
              className="w-full rounded-lg py-3 text-sm font-bold flex items-center justify-center gap-2"
            >
              {onbSaving && <Loader2 size={16} className="animate-spin" />} {t("onbContinue")}
            </button>
            <button onClick={logOut} style={{ color: COLORS.muted }} className="w-full py-2.5 text-xs font-semibold mt-1 underline">
              {t("onbLogout")}
            </button>
          </div>
        </div>
      )}
      {showShareModal && (() => {
        const msg = t("shareMessage");
        const enc = encodeURIComponent;
        const options = [
          { label: "WhatsApp", bg: "#25D366", href: `https://wa.me/?text=${enc(`${msg} ${SHARE_URL}`)}` },
          { label: "Facebook", bg: "#1877F2", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(SHARE_URL)}` },
          { label: "Telegram", bg: "#229ED9", href: `https://t.me/share/url?url=${enc(SHARE_URL)}&text=${enc(msg)}` },
          { label: "X", bg: "#111111", href: `https://twitter.com/intent/tweet?text=${enc(msg)}&url=${enc(SHARE_URL)}` },
        ];
        return (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" style={{ background: "rgba(27,42,74,0.5)" }} onClick={() => setShowShareModal(false)}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: "white" }} className="w-full max-w-sm rounded-2xl p-5 shadow-xl">
              <div className="flex items-start justify-between gap-3 mb-1">
                <p style={{ color: COLORS.night }} className="text-base font-bold">{t("shareTitle")}</p>
                <button onClick={() => setShowShareModal(false)} style={{ color: COLORS.muted }}>
                  <X size={18} />
                </button>
              </div>
              <p style={{ color: COLORS.muted }} className="text-xs mb-4">{t("shareSub")}</p>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {options.map((o) => (
                  <a
                    key={o.label}
                    href={o.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ background: o.bg, color: "white" }}
                    className="rounded-xl py-2.5 text-sm font-bold text-center"
                  >
                    {o.label}
                  </a>
                ))}
              </div>
              <button
                onClick={copyShareLink}
                style={{ borderColor: COLORS.line, color: shareCopied ? COLORS.teal : COLORS.night }}
                className="w-full border rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-2"
              >
                {shareCopied ? <Check size={16} /> : <ClipboardList size={16} />}
                {shareCopied ? t("shareCopied") : t("shareCopy")}
              </button>
              <p style={{ color: COLORS.muted }} className="text-xs text-center mt-3">margshri.in</p>
            </div>
          </div>
        );
      })()}

      {showIOSHint && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setShowIOSHint(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5">
            <p style={{ color: COLORS.night }} className="text-sm font-bold mb-3">{t("installOnIphoneTitle")}</p>
            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-2">
                <span style={{ background: COLORS.amber, color: COLORS.night }} className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</span>
                <p style={{ color: COLORS.charcoal }} className="text-sm">{t("installStep1")}</p>
              </div>
              <div className="flex items-start gap-2">
                <span style={{ background: COLORS.amber, color: COLORS.night }} className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</span>
                <p style={{ color: COLORS.charcoal }} className="text-sm">{t("installStep2")}</p>
              </div>
              <div className="flex items-start gap-2">
                <span style={{ background: COLORS.amber, color: COLORS.night }} className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</span>
                <p style={{ color: COLORS.charcoal }} className="text-sm">{t("installStep3")}</p>
              </div>
            </div>
            <button onClick={() => setShowIOSHint(false)} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-lg py-2.5 text-sm font-bold">
              {t("gotIt")}
            </button>
          </div>
        </div>
      )}

      {(showSafetyModal || (user && profileLoaded && !safetyAcknowledged && !needsOnboarding)) && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.6)" }}>
          <div style={{ background: COLORS.sand }} className="w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck size={22} color={COLORS.coral} />
              <p style={{ color: COLORS.night }} className="text-base font-bold">{t("safetyTitle")}</p>
            </div>
            <div className="space-y-3 mb-5">
              <p style={{ color: COLORS.charcoal }} className="text-sm">
                {t("safetyIntro")}
              </p>
              <ul style={{ color: COLORS.charcoal }} className="text-sm list-disc pl-5 space-y-1.5">
                <li>{t("safetyPoint1")}</li>
                <li>{t("safetyPoint2")}</li>
                <li>{t("safetyPoint3")}</li>
                <li>{t("safetyPoint4")}</li>
                <li>{t("safetyPoint5")}</li>
              </ul>
              <p style={{ color: COLORS.muted }} className="text-xs">
                {t("safetyAgeNote")}
              </p>
            </div>
            {user && !safetyAcknowledged ? (
              <button onClick={acknowledgeSafety} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-lg py-3 text-sm font-bold">
                {t("understood")}
              </button>
            ) : (
              <button onClick={() => setShowSafetyModal(false)} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-lg py-3 text-sm font-bold">
                {t("close")}
              </button>
            )}
          </div>
        </div>
      )}

      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setShowFeedbackModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5">
            <div className="flex items-center gap-2 mb-1">
              <Lightbulb size={20} color={COLORS.amber} />
              <p style={{ color: COLORS.night }} className="text-sm font-bold">{t("appFeedback")}</p>
            </div>
            <p style={{ color: COLORS.muted }} className="text-xs mb-4">{t("appFeedbackDesc")}</p>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder={t("writeYourFeedback")}
              style={{ borderColor: COLORS.line }}
              className="w-full border rounded-lg px-3 py-2 text-sm outline-none mb-4 resize-none"
              rows={4}
            />
            <div className="flex gap-2">
              <button onClick={() => setShowFeedbackModal(false)} style={{ borderColor: COLORS.line, color: COLORS.muted }} className="flex-1 border rounded-lg py-2.5 text-sm font-bold">
                {t("cancel")}
              </button>
              <button onClick={submitFeedback} style={{ background: COLORS.amber, color: COLORS.night }} className="flex-1 rounded-lg py-2.5 text-sm font-bold">
                {t("submitFeedback")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (screen === "landing") {
    return (
      <div
        style={{ background: `linear-gradient(180deg, ${COLORS.sand} 0%, #F2E9D8 100%)`, fontFamily: "ui-sans-serif, system-ui" }}
        className="w-full relative overflow-hidden"
      >
        <div
          className="absolute rounded-full pointer-events-none"
          style={{ width: 300, height: 300, background: COLORS.amber, opacity: 0.18, filter: "blur(70px)", top: -100, left: -100 }}
        />
        <div
          className="absolute rounded-full pointer-events-none"
          style={{ width: 260, height: 260, background: COLORS.teal, opacity: 0.15, filter: "blur(70px)", top: 200, right: -80 }}
        />

        {appSettings.announcementActive && appSettings.announcementText && (
          <div style={{ background: COLORS.amber, color: COLORS.night }} className="relative z-10 text-center text-sm font-semibold py-2.5 px-6">
            📢 {appSettings.announcementText}
          </div>
        )}

        {/* Top bar */}
        <div className="max-w-6xl mx-auto flex justify-between items-center px-6 pt-6 relative z-10">
          <div className="flex items-center gap-2.5">
            <div style={{ background: COLORS.amber }} className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shadow-lg">
              <MapPin size={20} color={COLORS.night} strokeWidth={2.5} />
            </div>
            <span style={{ color: COLORS.night, letterSpacing: "-0.03em" }} className="text-xl sm:text-2xl font-bold">
              Margshri
            </span>
            <span style={{ background: COLORS.amber, color: COLORS.night }} className="text-[10px] sm:text-xs font-bold px-2 py-1 rounded-full">
              शुभारंभ
            </span>
          </div>
          <button onClick={toggleLang} style={{ borderColor: COLORS.line, color: COLORS.night, background: "white" }} className="border rounded-full px-3 py-1.5 text-xs font-bold shadow-sm">
            {lang === "en" ? "हिं" : "EN"}
          </button>
        </div>

        {/* Hero */}
        <div className="max-w-6xl mx-auto px-6 py-10 lg:py-16 lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center relative z-10">
          <div className="w-full max-w-sm mx-auto lg:max-w-none lg:mx-0 animate-fade-up">
            <h1 style={{ color: COLORS.night, letterSpacing: "-0.02em" }} className="text-2xl lg:text-5xl font-bold text-center lg:text-left mb-4 leading-tight">
              {t("heroHeadline")}
            </h1>
            <p style={{ color: COLORS.charcoal }} className="text-base lg:text-lg font-medium text-center lg:text-left mb-8 px-2 lg:px-0">
              {t("tagline")}
            </p>

            <div className="relative mb-9 max-w-sm mx-auto lg:mx-0" style={{ height: 32 }}>
              <RouteLine />
              <div className="absolute animate-travel" style={{ top: "50%", marginTop: -14 }}>
                <div style={{ background: COLORS.night }} className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg">
                  <Car size={13} color="white" />
                </div>
              </div>
            </div>

            {!isStandalone && (
              <button
                onClick={() => {
                  if (installPrompt) handleInstallClick();
                  else setShowInstallHelp(true);
                }}
                style={{ background: COLORS.night, color: "white" }}
                className="w-full max-w-sm mx-auto lg:mx-0 flex items-center justify-center gap-2 rounded-xl py-3 font-bold text-sm mb-4 shadow-md lg:block"
              >
                {t("installApp")}
              </button>
            )}

            <button
              onClick={shareApp}
              style={{ borderColor: COLORS.night, color: COLORS.night, background: "white" }}
              className="w-full max-w-sm mx-auto lg:mx-0 flex items-center justify-center gap-2 border-2 rounded-xl py-2.5 font-bold text-sm mb-4"
            >
              <Share size={16} /> {t("shareApp")}
            </button>

            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto lg:mx-0 lg:max-w-md">
              <button
                onClick={() => enter("rider")}
                style={{ background: COLORS.amber, color: COLORS.night }}
                className="rounded-xl py-4 font-bold text-sm flex flex-col items-center gap-1.5 shadow-md"
              >
                <UsersIcon size={20} />
                {t("imRider")}
              </button>
              <button
                onClick={() => enter("owner")}
                style={{ background: COLORS.night, color: "white" }}
                className="rounded-xl py-4 font-bold text-sm flex flex-col items-center gap-1.5 shadow-md"
              >
                <Car size={20} />
                {t("imOwner")}
              </button>
            </div>

            <p style={{ color: COLORS.muted }} className="text-xs text-center lg:text-left mt-5 max-w-sm mx-auto lg:mx-0">
              {t("loginNote")}
            </p>
          </div>

          {/* Right visual — desktop only */}
          <div className="hidden lg:flex items-center justify-center">
            <div style={{ background: COLORS.night }} className="w-full rounded-3xl p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute rounded-full" style={{ width: 200, height: 200, background: COLORS.amber, opacity: 0.15, filter: "blur(50px)", top: -40, right: -40 }} />
              <div className="relative space-y-5">
                {[
                  { icon: Bike, label: "Bike" },
                  { icon: Car, label: "Car" },
                  { icon: Bus, label: "Bus" },
                ].map((v, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.08)" }} className="flex items-center gap-4 rounded-2xl p-4">
                    <div style={{ background: COLORS.amber }} className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                      <v.icon size={22} color={COLORS.night} />
                    </div>
                    <div className="flex-1">
                      <div style={{ background: "rgba(255,255,255,0.2)", width: `${70 - i * 10}%` }} className="h-2.5 rounded-full mb-2" />
                      <div style={{ background: "rgba(255,255,255,0.12)", width: `${45 - i * 5}%` }} className="h-2 rounded-full" />
                    </div>
                    <Star size={16} fill={COLORS.amber} color={COLORS.amber} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Feature highlights */}
        <div className="max-w-6xl mx-auto px-6 py-10 lg:py-14 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { icon: MapPin, title: t("feature1Title"), desc: t("feature1Desc") },
              { icon: Wallet, title: t("feature2Title"), desc: t("feature2Desc") },
              { icon: Bus, title: t("feature3Title"), desc: t("feature3Desc") },
            ].map((f, i) => (
              <div key={i} className="text-center sm:text-left">
                <div style={{ background: "white" }} className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm mb-4 mx-auto sm:mx-0">
                  <f.icon size={22} color={COLORS.night} />
                </div>
                <p style={{ color: COLORS.night }} className="text-base font-bold mb-1.5">{f.title}</p>
                <p style={{ color: COLORS.muted }} className="text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div style={{ background: COLORS.night }} className="relative z-10">
          <div className="max-w-6xl mx-auto px-6 py-10 lg:py-14">
            <p style={{ color: "white" }} className="text-xl lg:text-2xl font-bold text-center mb-10">{t("howItWorksHeading")}</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-6">
              {[
                { icon: ClipboardList, title: t("stepPost"), desc: t("stepPostDesc") },
                { icon: UsersIcon, title: t("stepMatch"), desc: t("stepMatchDesc") },
                { icon: MessageCircle, title: t("stepChat"), desc: t("stepChatDesc") },
                { icon: ShieldCheck, title: t("stepVerify"), desc: t("stepVerifyDesc") },
                { icon: Star, title: t("stepRide"), desc: t("stepRideDesc") },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div style={{ background: COLORS.amber }} className="w-11 h-11 rounded-xl flex items-center justify-center mb-3 mx-auto">
                    <s.icon size={19} color={COLORS.night} />
                  </div>
                  <p style={{ color: "white" }} className="text-sm font-bold mb-1">{s.title}</p>
                  <p style={{ color: "rgba(255,255,255,0.6)" }} className="text-xs leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Install guide (hidden when already opened as the installed app / Android TWA) */}
        {!isStandalone && (
          <div id="install-guide" className="relative z-10">
            <div className="max-w-6xl mx-auto px-6 py-10 lg:py-14">
              <div className="text-center mb-6">
                <div style={{ background: COLORS.amber }} className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Download size={22} color={COLORS.night} />
                </div>
                <p style={{ color: COLORS.night }} className="text-xl lg:text-2xl font-bold">{t("installGuideTitle")}</p>
                <p style={{ color: COLORS.muted }} className="text-sm mt-1.5 max-w-md mx-auto">{t("installGuideSub")}</p>
              </div>

              <div style={{ background: "white", borderColor: COLORS.line }} className="max-w-xl mx-auto border rounded-2xl shadow-sm overflow-hidden">
                <div style={{ borderColor: COLORS.line }} className="grid grid-cols-3 border-b">
                  {[
                    { id: "android", icon: Smartphone, label: t("tabAndroid") },
                    { id: "iphone", icon: Smartphone, label: t("tabIphone") },
                    { id: "laptop", icon: Laptop, label: t("tabLaptop") },
                  ].map((tab) => {
                    const active = installTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setInstallTab(tab.id)}
                        style={{
                          color: active ? COLORS.night : COLORS.muted,
                          background: active ? "#FDF1DE" : "white",
                          borderBottom: active ? `3px solid ${COLORS.amber}` : "3px solid transparent",
                        }}
                        className="flex items-center justify-center gap-1.5 py-3 text-sm font-bold"
                      >
                        <tab.icon size={15} /> {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-5 space-y-4">
                  {(installTab === "android"
                    ? [
                        { icon: Globe, text: t("andStep1") },
                        { icon: MoreVertical, text: t("andStep2") },
                        { icon: PlusSquare, text: t("andStep3") },
                      ]
                    : installTab === "iphone"
                    ? [
                        { icon: Globe, text: t("iosStep1") },
                        { icon: Share, text: t("iosStep2") },
                        { icon: PlusSquare, text: t("iosStep3") },
                      ]
                    : [
                        { icon: Globe, text: t("pcStep1") },
                        { icon: Download, text: t("pcStep2") },
                        { icon: Laptop, text: t("pcStep3") },
                      ]
                  ).map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div style={{ background: COLORS.amber, color: COLORS.night }} className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                        {i + 1}
                      </div>
                      <div style={{ background: "#F3EFE6" }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                        <step.icon size={16} color={COLORS.night} />
                      </div>
                      <p style={{ color: COLORS.charcoal }} className="text-sm leading-relaxed pt-1.5">{step.text}</p>
                    </div>
                  ))}

                  {installPrompt && installTab !== "iphone" && (
                    <button
                      onClick={handleInstallClick}
                      style={{ background: COLORS.night, color: "white" }}
                      className="w-full flex items-center justify-center gap-2 rounded-xl py-3 font-bold text-sm shadow-md"
                    >
                      <Download size={16} /> {t("installNow")}
                    </button>
                  )}

                  <p style={{ color: COLORS.teal, background: "#E6F3F1" }} className="text-xs font-semibold rounded-lg px-3 py-2">
                    ✅ {t("installDone")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto mt-5">
                {[
                  { icon: Check, text: t("installFeat1") },
                  { icon: Clock, text: t("installFeat2") },
                  { icon: ShieldCheck, text: t("installFeat3") },
                ].map((f, i) => (
                  <div key={i} className="text-center">
                    <div style={{ borderColor: COLORS.amber }} className="w-9 h-9 rounded-full border-2 flex items-center justify-center mx-auto mb-1.5">
                      <f.icon size={16} color={COLORS.night} />
                    </div>
                    <p style={{ color: COLORS.night }} className="text-xs font-semibold leading-snug">{f.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="max-w-6xl mx-auto px-6 py-8 relative z-10">
          {/* Popular routes: plain links so Google can follow them to the route pages */}
          <nav aria-label={t("popularRoutes")} className="mb-6">
            <p style={{ color: COLORS.night }} className="text-sm font-bold text-center mb-3">{t("popularRoutes")}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                ["/carpool-noida", lang === "hi" ? "नोएडा कारपूल" : "Carpool in Noida"],
                ["/greater-noida-to-noida-carpool", "Greater Noida → Noida"],
                ["/noida-to-delhi-carpool", "Noida → Delhi"],
                ["/noida-to-gurugram-carpool", "Noida → Gurugram (Gurgaon)"],
                ["/noida-office-carpool", t("officeCarpool")],
                ["/greater-noida-west-office-carpool", "Greater Noida West office carpool"],
                ["/noida-sector-62-office-carpool", "Sector 62 office carpool"],
                ["/bike-pooling-noida", lang === "hi" ? "नोएडा बाइक पूलिंग" : "Bike pooling Noida"],
                ["/ghaziabad-to-noida-carpool", lang === "hi" ? "ग़ाज़ियाबाद → नोएडा" : "Ghaziabad → Noida carpool"],
                ["/carpool-noida-hindi", "नोएडा में कारपूल (हिंदी)"],
                ["/about", lang === "hi" ? "Margshri के बारे में" : "About Margshri"],
              ].map(([href, label]) => (
                <a key={href} href={href} style={{ color: COLORS.night, borderColor: COLORS.line }} className="bg-white border rounded-full px-3 py-1.5 text-xs font-semibold">
                  {label}
                </a>
              ))}
            </div>
          </nav>
          {/* Official social pages */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <a href="https://www.instagram.com/margshri_official/" target="_blank" rel="noopener noreferrer me" aria-label="Margshri on Instagram" style={{ color: COLORS.night, borderColor: COLORS.line }} className="bg-white border rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
              <Instagram size={14} /> @margshri_official
            </a>
            <a href="https://www.facebook.com/Margshriofficial/" target="_blank" rel="noopener noreferrer me" aria-label="Margshri on Facebook" style={{ color: COLORS.night, borderColor: COLORS.line }} className="bg-white border rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
              <Facebook size={14} /> Facebook
            </a>
          </div>
          <button onClick={() => setShowSafetyModal(true)} style={{ color: COLORS.muted }} className="text-xs underline text-center block mx-auto mb-2">
            {t("safetyLink")}
          </button>

          <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
            <button onClick={() => setScreen("privacy")} style={{ color: COLORS.muted }} className="text-xs underline">
              Privacy Policy
            </button>
            <span style={{ color: COLORS.line }}>|</span>
            <button onClick={() => setScreen("terms")} style={{ color: COLORS.muted }} className="text-xs underline">
              Terms of Service
            </button>
            <span style={{ color: COLORS.line }}>|</span>
            <button onClick={() => requireAuth(() => setShowFeedbackModal(true))} style={{ color: COLORS.muted }} className="text-xs underline">
              {t("appFeedback")}
            </button>
          </div>

          <div className="max-w-sm mx-auto">
            <AdSlot clientId={appSettings.adsenseClientId} slotId={appSettings.adsenseSlotId} />
          </div>

          {isAdmin && (
            <button
              onClick={() => setScreen("admin")}
              style={{ background: COLORS.night, color: "white" }}
              className="max-w-sm mx-auto w-full flex items-center justify-center gap-2 rounded-xl py-2.5 font-bold text-sm mt-4"
            >
              <LayoutDashboard size={16} /> {t("adminPanel")}
            </button>
          )}
        </div>
        {renderGlobalModals()}
      </div>
    );
  }

  return (
    <div style={{ background: `linear-gradient(180deg, ${COLORS.sand} 0%, #F2E9D8 100%)`, minHeight: "100dvh", fontFamily: "ui-sans-serif, system-ui" }} className="w-full">
      <div style={{ background: "white" }} className="shadow-sm relative z-10">
        <div className="flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 max-w-6xl mx-auto">
          <Logo />
          <button
            onClick={() => setShowSidebar(true)}
            style={{ borderColor: COLORS.line, color: COLORS.night }}
            className="border rounded-full p-2 shrink-0"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {showSidebar && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setShowSidebar(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full max-w-xs h-full overflow-y-auto shadow-xl flex flex-col">
            <div style={{ borderColor: COLORS.line }} className="flex items-center justify-between px-5 py-4 border-b">
              <Logo />
              <button onClick={() => setShowSidebar(false)} style={{ color: COLORS.muted }}>
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 p-5 space-y-2">
              {user && (
                <div style={{ borderColor: COLORS.line }} className="flex items-center gap-3 border rounded-xl px-3 py-3 mb-3 bg-white">
                  <div style={{ background: COLORS.night }} className="w-9 h-9 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                    {user.photoURL ? <img src={user.photoURL} alt="" className="w-full h-full object-cover" /> : <User size={16} color="white" />}
                  </div>
                  <div className="min-w-0">
                    <span style={{ color: COLORS.charcoal }} className="font-semibold text-sm break-words block">{name}</span>
                    {myPhone && (
                      <span style={{ color: COLORS.muted }} className="text-xs block mt-0.5">
                        📞 +91 {/^\d{10}$/.test(myPhone) ? `${myPhone.slice(0, 5)} ${myPhone.slice(5)}` : myPhone}
                      </span>
                    )}
                    {myBadge && (
                      <span style={{ color: COLORS.night, background: "#FDF1DE" }} className="inline-block text-[11px] font-bold rounded-full px-2 py-0.5 mt-1">
                        {myBadge.emoji} {t(myBadge.key)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={() => setScreen("landing")}
                style={{ color: COLORS.charcoal }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-white"
              >
                <Home size={18} /> {t("home")}
              </button>

              <button
                onClick={shareApp}
                style={{ color: COLORS.charcoal }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-white"
              >
                <Share size={18} /> {t("shareApp")}
              </button>

              {user && myReferralCode && (
                <button
                  onClick={() => { setShowSidebar(false); setShowReferralPoster(true); }}
                  style={{ color: COLORS.night, background: "#FDF1DE" }}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold"
                >
                  <Gift size={18} /> {t("refMenu")}
                  {myReferralCount > 0 && (
                    <span style={{ background: COLORS.amber }} className="ml-auto text-xs rounded-full px-2 py-0.5">{myReferralCount}</span>
                  )}
                </button>
              )}

              <button
                onClick={toggleLang}
                style={{ color: COLORS.charcoal }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-white"
              >
                <span style={{ width: 18 }} className="text-center font-bold">{lang === "en" ? "हिं" : "EN"}</span>
                {lang === "en" ? "हिंदी में देखें" : "View in English"}
              </button>

              {isAdmin && screen !== "admin" && (
                <button
                  onClick={() => setScreen("admin")}
                  style={{ color: COLORS.charcoal }}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-white"
                >
                  <LayoutDashboard size={18} /> {t("adminPanel")}
                </button>
              )}

              {user && (
                <>
                  <button
                    onClick={() => {
                      setPhoneInput(myPhone);
                      setShowPhoneModal(true);
                      setShowSidebar(false);
                    }}
                    style={{ color: myPhone ? COLORS.charcoal : COLORS.coral }}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-white"
                  >
                    <span style={{ width: 18 }} className="text-center">📞</span> {myPhone ? t("editPhone") : t("addPhone")}
                  </button>

                  <button
                    onClick={() => {
                      setShowFeedbackModal(true);
                      setShowSidebar(false);
                    }}
                    style={{ color: COLORS.charcoal }}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-white"
                  >
                    <Lightbulb size={18} /> {t("appFeedback")}
                  </button>
                </>
              )}
            </div>

            <div style={{ borderColor: COLORS.line }} className="p-5 border-t">
              {user ? (
                <button onClick={logOut} style={{ borderColor: COLORS.line, color: COLORS.coral }} className="w-full border rounded-xl py-2.5 text-sm font-bold">
                  {t("signOut")}
                </button>
              ) : (
                <>
                <button onClick={() => { setShowSidebar(false); signInWithGoogle(); }} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-2">
                  {t("continueGoogle")}
                </button>
                <button onClick={() => { setShowSidebar(false); openLogin(); setLoginStage("email"); }} style={{ color: COLORS.muted }} className="w-full text-xs underline mt-2">
                  {t("loginEmailInstead")}
                </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {successMsg && (
        <div style={{ background: "#E4F3EF", color: "#1F6F63" }} className="text-xs font-semibold text-center py-2 px-4">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ background: "#FBE9E7", color: COLORS.coral }} className="flex items-center justify-center gap-2 text-xs font-semibold text-center py-2 px-4">
          <span>{errorMsg}</span>
          <button
            onClick={() => {
              if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
              setErrorMsg("");
            }}
            style={{ color: COLORS.coral }}
            className="shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {screen === "rider" && !dataLoaded && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={22} className="animate-spin" color={COLORS.muted} />
        </div>
      )}

      {screen === "rider" && dataLoaded && (
        <div className="p-4 sm:p-6 max-w-2xl lg:max-w-5xl mx-auto">
          <div className="mb-4"><ModeToggle /></div>
          <NotifBanner />
          <SectionHeading icon={Search}>{t("findRide")}</SectionHeading>
          <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-2xl p-4 mb-6">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <LocationInput placeholder={t("from")} value={search.from} onChange={(v) => setSearch({ ...search, from: v })} />
              <LocationInput placeholder={t("to")} value={search.to} onChange={(v) => setSearch({ ...search, to: v })} />
            </div>
            <div className="flex gap-2 mb-3">
              {Object.entries(VEHICLE_META).map(([key, m]) => {
                const Icon = m.icon;
                const active = search.type === key;
                return (
                  <button key={key} onClick={() => setSearch({ ...search, type: key })}
                    style={active ? { background: COLORS.amber, color: COLORS.night } : { background: "#F3EFE6", color: COLORS.muted }}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold">
                    <Icon size={15} /> {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {myAlerts.length > 0 && (
            <div className="mb-4">
              <p style={{ color: COLORS.charcoal }} className="text-xs font-bold mb-1.5">🔔 {t("myAlerts")}</p>
              <div className="flex flex-wrap gap-2">
                {myAlerts.map((a) => (
                  <span key={a.id} style={{ background: "#FDF1DE", color: COLORS.night, borderColor: "#F2D3A0" }} className="border rounded-full pl-3 pr-1 py-1 text-xs font-semibold inline-flex items-center gap-1">
                    {a.from} → {a.to}
                    <button type="button" aria-label="Remove alert" onClick={() => removeRouteAlert(a.id)} style={{ color: COLORS.muted }} className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-white">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-1.5 overflow-x-auto pb-1 mb-3">
            {[["all", "dayAll"], ["today", "dayToday"], ["tomorrow", "dayTomorrow"]].map(([k, label]) => {
              const on = rideDay === k;
              return (
                <button key={k} onClick={() => setRideDay(k)} style={on ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.charcoal }} className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold">
                  {t(label)}
                </button>
              );
            })}
            <label style={pickedDayLabel ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.charcoal }} className="relative shrink-0 rounded-full px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
              <Calendar size={12} /> {pickedDayLabel || t("dayPick")}
              <input
                type="date"
                min={ymd(new Date())}
                value={pickedDayLabel ? rideDay : ""}
                onChange={(e) => setRideDay(e.target.value || "all")}
                onClick={(e) => { try { e.currentTarget.showPicker && e.currentTarget.showPicker(); } catch {} }}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                aria-label={t("dayPick")}
              />
            </label>
          </div>

          <div className="flex items-center justify-between mb-4">
            <p style={{ color: COLORS.muted }} className="text-xs font-semibold">
              {filteredVehicles.length} {t("resultsCount")}
            </p>
            <button
              onClick={() => setShowFilterModal(true)}
              style={{ borderColor: COLORS.line, color: COLORS.night, background: "white" }}
              className="flex items-center gap-1.5 border rounded-full px-3 py-1.5 text-xs font-bold shadow-sm"
            >
              <Filter size={13} /> {t("filter")}
              {(activeTagFilters.length > 0 || timeOfDayFilter) && (
                <span style={{ background: COLORS.amber, color: COLORS.night }} className="w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold">
                  {activeTagFilters.length + (timeOfDayFilter ? 1 : 0)}
                </span>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
            {filteredVehicles.length === 0 && (
              <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-2xl p-4 text-center mb-3">
                <PackageSearch size={28} color={COLORS.line} className="mx-auto mb-2" />
                <p style={{ color: COLORS.muted }} className="text-sm mb-3">{t("noVehiclesFound")}</p>
                {rideDay !== "all" && (
                  <button onClick={() => setRideDay("all")} style={{ borderColor: COLORS.night, color: COLORS.night }} className="border rounded-full px-4 py-1.5 text-xs font-bold mb-3">
                    {t("dayShowAll")}
                  </button>
                )}
                {search.from.trim() && search.to.trim() && (
                  <div style={{ background: "#FDF1DE", borderColor: "#F2D3A0" }} className="border rounded-xl p-3 mb-4 text-left">
                    {findAlert(search.from, search.to, search.type) ? (
                      <p style={{ color: "#1F6F63" }} className="text-sm font-semibold">{t("alertSet")}</p>
                    ) : (
                      <>
                        <p style={{ color: COLORS.night }} className="text-sm font-bold mb-1">{t("alertTitle")}</p>
                        <p style={{ color: "#5B3B05" }} className="text-xs mb-2">{search.from.trim()} → {search.to.trim()} · {t("alertExpiry")}</p>
                        <button type="button" onClick={() => requireAuth(() => createRouteAlert(search.from, search.to, search.type))} style={{ background: COLORS.night, color: "white" }} className="text-sm font-bold px-4 py-2 rounded-lg">
                          {t("alertBtn")}
                        </button>
                      </>
                    )}
                  </div>
                )}
                <p style={{ color: COLORS.charcoal }} className="text-sm font-bold mb-3">{t("postOwnRequestPrompt")}</p>
                {(() => {
                  const field = (key, label, control, span) => (
                    <div id={"rf-" + key} className={"text-left " + (span ? "col-span-2" : "")}>
                      <label style={{ color: rErrors[key] ? "#B23A2E" : COLORS.charcoal }} className="block text-xs font-semibold mb-1">
                        {label} <span style={{ color: COLORS.coral }}>*</span>
                      </label>
                      <div style={{ boxShadow: rErrors[key] ? `0 0 0 1.5px ${COLORS.coral}` : "none" }} className="rounded-lg">{control}</div>
                      {rErrors[key] && <p style={{ color: "#B23A2E" }} className="text-[11px] mt-1 font-medium">{rErrors[key]}</p>}
                    </div>
                  );
                  const inputCls = "w-full border rounded-lg px-3 py-2 text-sm outline-none bg-white";
                  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
                  const max = maxSeatsFor(search.type);
                  return (
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {field("from", t("from"), <LocationInput placeholder={t("from")} value={rform.from} onChange={(v) => setRField("from", v)} />)}
                      {field("to", t("to"), <LocationInput placeholder={t("to")} value={rform.to} onChange={(v) => setRField("to", v)} />)}
                      {field("date", t("lblDate"), <input type="date" min={today} value={rform.date} onChange={(e) => setRField("date", e.target.value)} style={{ borderColor: COLORS.line, color: rform.date ? COLORS.charcoal : COLORS.muted }} className={inputCls} />)}
                      {field("clock", t("lblTime"), <input type="time" value={rform.clock} onChange={(e) => setRField("clock", e.target.value)} style={{ borderColor: COLORS.line, color: rform.clock ? COLORS.charcoal : COLORS.muted }} className={inputCls} />)}
                      {field("seatsNeeded", t("seatsWanted"), (
                        <div className="relative">
                          <input type="number" inputMode="numeric" min="1" max={max} placeholder={`1–${max}`} value={rform.seatsNeeded} onChange={(e) => setRField("seatsNeeded", e.target.value)} style={{ borderColor: COLORS.line }} className={inputCls + " pr-16"} />
                          <span style={{ color: COLORS.muted }} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none">{t("seats")}</span>
                        </div>
                      ), true)}
                      <div className="text-left col-span-2">
                        <label style={{ color: COLORS.charcoal }} className="block text-xs font-semibold mb-1">
                          {t("budgetPerSeat")} <span style={{ color: COLORS.muted }} className="font-normal">({t("optional")})</span>
                        </label>
                        <div className="relative">
                          <input type="number" inputMode="numeric" min="1" placeholder="₹" value={rform.budget} onChange={(e) => setRField("budget", e.target.value)} style={{ borderColor: COLORS.line }} className={inputCls + " pr-16"} />
                          <span style={{ color: COLORS.muted }} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none">{t("perSeatSuffix")}</span>
                        </div>
                        <p style={{ color: COLORS.muted }} className="text-[11px] mt-1">{t("budgetHint")}</p>
                      </div>
                    </div>
                  );
                })()}
                <p style={{ color: COLORS.muted }} className="text-[11px] text-center mb-2">{t("costSharingNotice")}</p>
                <button onClick={() => requireAuth(postRiderRequest)} disabled={syncing} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-lg py-2.5 text-sm font-bold disabled:opacity-50 shadow-md">
                  {t("postMyRequest")}
                </button>
              </div>
            )}
            {filteredVehicles.map((v, index) => {
              const Icon = VEHICLE_META[v.type].icon;
              const already = requests.find((r) => r.vehicleId === v.id && r.riderName === name && !["cancelled", "rejected"].includes(r.status));
              const isNear = nearbyIds.has(v.id);
              const firstNear = isNear && (index === 0 || !nearbyIds.has(filteredVehicles[index - 1].id));
              return (
                <React.Fragment key={v.id}>
                {firstNear && (
                  <div className="lg:col-span-2 mt-1">
                    <p style={{ color: COLORS.night }} className="text-sm font-extrabold flex items-center gap-1.5">
                      <MapPin size={15} color={COLORS.amber} /> {t("nearbyHeading")}
                    </p>
                    <p style={{ color: COLORS.muted }} className="text-xs mt-0.5 leading-snug">
                      {index === 0 ? t("nearbyOnlyNote") + " " : ""}{t("nearbyNote")}
                    </p>
                    {index === 0 && search.from.trim() && search.to.trim() && !findAlert(search.from, search.to, search.type) && (
                      <button type="button" onClick={() => requireAuth(() => createRouteAlert(search.from, search.to, search.type))} style={{ color: COLORS.night, borderColor: COLORS.amber, background: "#FDF1DE" }} className="mt-2 text-xs font-bold px-3 py-1.5 rounded-full border">
                        🔔 {t("alertBtn")}
                      </button>
                    )}
                  </div>
                )}
                <div id={"veh-" + v.id} style={{ borderColor: v.id === sharedVehicleId ? COLORS.amber : COLORS.line, borderWidth: v.id === sharedVehicleId ? 2 : 1 }} className="bg-white border rounded-2xl p-4 shadow-sm">
                  {isNear && v.id !== sharedVehicleId && (
                    <p style={{ background: "#EAF2FB", color: "#2B5A8C" }} className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full mb-2">
                      <MapPin size={11} /> {t("nearbyBadge")}
                    </p>
                  )}
                  {v.id === sharedVehicleId && (
                    <p style={{ background: "#FDF1DE", color: "#8A5A08" }} className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full mb-2">
                      <Share size={11} /> {t("sharedWithYou")}
                    </p>
                  )}
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div style={{ background: COLORS.night }} className="w-9 h-9 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                        {v.ownerPhoto ? <img src={v.ownerPhoto} alt="" className="w-full h-full object-cover" /> : <Icon size={16} color="white" />}
                      </div>
                      <div>
                        <p style={{ color: COLORS.charcoal }} className="text-sm font-bold flex items-center gap-1">
                          {v.owner}
                          {getAvgRating(v.owner) && (
                            <button onClick={() => setViewingReviewsFor(v.owner)} style={{ color: COLORS.muted }} className="text-xs font-normal flex items-center gap-0.5">
                              <Star size={11} fill={COLORS.amber} color={COLORS.amber} /> {getAvgRating(v.owner).avg} ({getAvgRating(v.owner).count})
                            </button>
                          )}
                          {v.instantBooking && (
                            <span style={{ background: "#E4F3EF", color: COLORS.teal }} className="text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                              {t("instantBookingBadge")}
                            </span>
                          )}
                        </p>
                        {(v.vehicleName || v.vehicleNumber) && (
                          <p style={{ color: COLORS.charcoal }} className="text-xs font-semibold">
                            {v.vehicleName}{v.vehicleName && v.vehicleNumber ? " · " : ""}{v.vehicleNumber}
                          </p>
                        )}
                        <p style={{ color: COLORS.muted }} className="text-xs flex items-center gap-1"><Clock size={11} /> {v.time}{v.duration ? ` · ~${v.duration}` : ""}</p>
                        {getReliability(v.owner) && (
                          <p style={{ color: getReliability(v.owner).pct >= 80 ? COLORS.teal : COLORS.coral }} className="text-xs font-semibold flex items-center gap-1 mt-0.5">
                            <ShieldCheck size={11} /> {getReliability(v.owner).pct}% reliable ({getReliability(v.owner).total} rides)
                          </p>
                        )}
                      </div>
                    </div>
                    <p style={{ color: COLORS.night }} className="text-sm font-bold">₹{v.price}</p>
                  </div>
                  {v.tags && Object.values(v.tags).some(Boolean) && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {v.tags.womenOnly && <span style={{ background: "#FBE9F0", color: "#C2185B" }} className="text-[10px] font-semibold px-2 py-0.5 rounded-full">{t("womenOnly")}</span>}
                      {v.tags.nonSmoker && <span style={{ background: "#E4F3EF", color: COLORS.teal }} className="text-[10px] font-semibold px-2 py-0.5 rounded-full">{t("nonSmoker")}</span>}
                      {v.tags.ac && <span style={{ background: "#E7EEFB", color: "#3355AA" }} className="text-[10px] font-semibold px-2 py-0.5 rounded-full">{t("ac")}</span>}
                      {v.tags.luggage && <span style={{ background: "#FDF1DE", color: "#B4700C" }} className="text-[10px] font-semibold px-2 py-0.5 rounded-full">{t("luggage")}</span>}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs mb-2" style={{ color: COLORS.charcoal }}>
                    <span className="font-semibold">{v.from}</span>
                    <span className="font-semibold">{v.to} <span style={{ color: COLORS.muted, fontWeight: 400 }}>{t("fullRoute")}</span></span>
                  </div>
                  <RouteLine compact stopCount={(v.stops || []).length} />
                  {v.stops && v.stops.length > 0 && !already && (
                    <div className="mt-2">
                      <label style={{ color: COLORS.muted }} className="text-[10px] font-semibold block mb-1">{t("aapkaKahanUtrenge")}</label>
                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={getSelectedDest(v).name}
                          onChange={(e) => {
                            const stop = v.stops.find((s) => s.name === e.target.value);
                            const dest = stop ? { name: stop.name, price: stop.price } : { name: v.to, price: v.price };
                            setDestSelections((prev) => ({ ...prev, [v.id]: dest }));
                            setOfferPrices((prev) => {
                              const updated = { ...prev };
                              delete updated[v.id];
                              return updated;
                            });
                          }}
                          style={{ borderColor: COLORS.line, color: COLORS.charcoal }}
                          className="flex-1 min-w-0 border rounded-lg px-2 py-1.5 text-xs outline-none"
                        >
                          <option value={v.to}>{v.to} {t("fullRoute")}</option>
                          {v.stops.map((s, i) => (
                            <option key={i} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <span style={{ background: "#FDF1DE", color: "#B4700C" }} className="text-xs font-bold px-2.5 py-1.5 rounded-lg whitespace-nowrap">
                          {t("yourFare")}: ₹{getSelectedDest(v).price}
                        </span>
                      </div>
                    </div>
                  )}
                  {v.stops && v.stops.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {v.stops.map((s, i) => (
                        <span key={i} style={{ background: "#F3EFE6", color: COLORS.charcoal }} className="text-[10px] px-2 py-0.5 rounded-full">
                          {s.name} · ₹{s.price}
                        </span>
                      ))}
                    </div>
                  )}
                  {!already && (
                    <div className="flex items-center justify-between gap-2 mt-3">
                      <span style={{ color: COLORS.muted }} className="text-xs shrink-0">{t("yourOffer")}</span>
                      <div className="flex items-center gap-2">
                        {getOfferPrice(v) !== getSelectedDest(v).price && (
                          <span style={{ color: COLORS.muted, textDecoration: "line-through" }} className="text-xs">₹{getSelectedDest(v).price}</span>
                        )}
                        <div className="relative">
                          <span style={{ color: COLORS.muted }} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none">₹</span>
                          <input
                            type="number"
                            min="1"
                            value={getOfferPrice(v)}
                            onChange={(e) => setOfferPrices((prev) => ({ ...prev, [v.id]: Number(e.target.value) || 0 }))}
                            style={{ borderColor: COLORS.line, color: COLORS.charcoal }}
                            className="w-20 border rounded-lg pl-5 pr-2 py-1 text-xs font-bold outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between items-center mt-3">
                    <div className="flex items-center gap-2">
                      <span style={{ color: COLORS.muted }} className="text-xs">{v.seats} {t("seatsOpen")}</span>
                      <button onClick={() => shareRide(v)} style={{ color: COLORS.teal, borderColor: COLORS.line }} className="flex items-center gap-1 border rounded-lg px-2 py-1 text-[11px] font-bold" aria-label={t("shareRide")}>
                        <Share size={12} /> {t("shareRide")}
                      </button>
                    </div>
                    {already ? (
                      <Badge status={already.status} lang={lang} />
                    ) : (
                      <div className="flex items-center gap-2">
                        <div style={{ borderColor: COLORS.line }} className="flex items-center border rounded-lg overflow-hidden">
                          <button
                            onClick={() => adjustSeats(v.id, -1, v.seats)}
                            style={{ color: COLORS.charcoal }}
                            className="px-2 py-1 text-sm font-bold"
                          >
                            −
                          </button>
                          <span style={{ color: COLORS.charcoal, borderColor: COLORS.line }} className="px-2 text-xs font-bold border-l border-r whitespace-nowrap">
                            {getSeatCount(v.id, v.seats)} {t("seats")}
                          </span>
                          <button
                            onClick={() => adjustSeats(v.id, 1, v.seats)}
                            style={{ color: COLORS.charcoal }}
                            className="px-2 py-1 text-sm font-bold"
                          >
                            +
                          </button>
                        </div>
                        <button onClick={() => requireAuth(() => sendRequest(v))} disabled={syncing} style={{ background: v.instantBooking ? COLORS.teal : COLORS.amber, color: v.instantBooking ? "white" : COLORS.night }} className="text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-50">
                          {v.instantBooking ? `⚡ ${t("instantBooking")}` : t("sendRequest")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {(index + 1) % 3 === 0 && <AdSlot clientId={appSettings.adsenseClientId} slotId={appSettings.adsenseSlotId} />}
                </React.Fragment>
              );
            })}
          </div>

          {myRequests.length > 0 && (
            <>
              <SectionHeading icon={Inbox} size="sm">{t("myRequests")}</SectionHeading>
              {(() => {
                const groups = groupBookings(myRequests);
                const tab = pickTab(riderTab, groups);
                return (
                  <>
                    {renderBookingTabs(groups, tab, setRiderTab)}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
                      {groups[tab].length === 0 && (
                        <div className="text-center py-8 lg:col-span-2">
                          <Inbox size={28} color={COLORS.line} className="mx-auto mb-2" />
                          <p style={{ color: COLORS.muted }} className="text-sm">{t(emptyLabel[tab])}</p>
                        </div>
                      )}
                      {groups[tab].map((r) => {
                        const bookedVehicle = vehicles.find((v) => v.id === r.vehicleId);
                        const cat = bookingCategory(r);
                        const showContact = ["accepted", "completed"].includes(r.status) && bookedVehicle?.ownerPhone && cat !== "cancelled";
                        const chatBtn = (
                          <button key="chat" onClick={() => requireAuth(() => openChat(r.id, r.owner))} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="relative border rounded-full p-1.5" aria-label="chat">
                            <MessageCircle size={14} />
                            {hasUnreadMessages(r.id) && <span style={{ background: COLORS.coral }} className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white" />}
                          </button>
                        );
                        const actions = [
                          chatBtn,
                          (cat === "waiting" || cat === "upcoming") && (
                            <button key="cancel" onClick={() => requireAuth(() => cancelRequest(r.id))} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                              {t("cancel")}
                            </button>
                          ),
                          r.status === "completed" && !hasReviewed(r.id) && (
                            <button key="rate" onClick={() => requireAuth(() => setActiveReview({ requestId: r.id, revieweeName: r.owner }))} style={{ background: COLORS.amber, color: COLORS.night }} className="text-xs font-bold px-2.5 py-1.5 rounded-lg">
                              {t("rateOwner")}
                            </button>
                          ),
                        ];
                        const extra = (
                          <>
                            {showContact && (
                              <a href={`tel:${bookedVehicle.ownerPhone}`} style={{ color: COLORS.teal }} className="text-xs font-bold mt-3 inline-block">
                                📞 {t("callOwner")}: {bookedVehicle.ownerPhone}
                              </a>
                            )}
                            {r.status === "pending" && Date.now() - (r.createdAt || 0) > 15 * 60 * 1000 && (
                              <div style={{ background: "#FDF1DE", borderColor: "#F2D3A0" }} className="border rounded-xl px-3 py-2.5 mt-3">
                                <p style={{ color: "#5B3B05" }} className="text-xs leading-snug">{t("nudgeDriverHint")}</p>
                                {r.remindedAt && Date.now() - r.remindedAt < 30 * 60 * 1000 ? (
                                  <p style={{ color: "#8A5A08" }} className="text-xs font-bold mt-2">✓ {t("nudgeDriverDone")}</p>
                                ) : (
                                  <button
                                    onClick={() => requireAuth(() => remindDriver(r.id))}
                                    style={{ background: COLORS.night, color: "white" }}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg mt-2"
                                  >
                                    🔔 {t("nudgeDriverBtn")}
                                  </button>
                                )}
                              </div>
                            )}
                            {cat === "upcoming" && (
                              <>
                                <div className="mt-2">
                                  <RouteButton from={bookedVehicle?.from || r.from} to={bookedVehicle?.to || r.to} stops={bookedVehicle?.stops} label={t("routeTraffic")} />
                                </div>
                                <p style={{ background: "#FDF1DE", color: "#8A5A08" }} className="text-xs rounded-lg px-3 py-2 mt-2">
                                  {t("idCheckReminder")}
                                </p>
                              </>
                            )}
                          </>
                        );
                        return renderBookingCard(r, "rider", {
                          person: r.owner,
                          rating: getAvgRating(r.owner)?.avg,
                          onRating: () => setViewingReviewsFor(r.owner),
                          actions,
                          extra,
                        });
                      })}
                    </div>
                  </>
                );
              })()}
            </>
          )}

          {myRiderPosts.length > 0 && (
            <>
              <SectionHeading icon={PackageSearch} size="sm">{t("myPostedRequests")}</SectionHeading>
              {(() => {
                const grace = 60 * 60 * 1000;
                const passed = (p) => p.timestamp && p.timestamp < Date.now() - grace;
                const groups = { upcoming: [], waiting: [], past: [], cancelled: [] };
                myRiderPosts.forEach((p) => {
                  if (p.status === "matched") groups[passed(p) ? "past" : "upcoming"].push(p);
                  else groups[passed(p) ? "cancelled" : "waiting"].push(p);
                });
                const k = (p) => p.timestamp || 0;
                groups.upcoming.sort((a, b) => (k(a) || 9e15) - (k(b) || 9e15));
                groups.waiting.sort((a, b) => (k(a) || 9e15) - (k(b) || 9e15));
                groups.past.sort((a, b) => k(b) - k(a));
                groups.cancelled.sort((a, b) => k(b) - k(a));
                const tab = pickTab(postTab, groups);
                const labels = { upcoming: "tabDriverFound", waiting: "tabSearching", past: "tabPast", cancelled: "tabExpired" };
                const empties = { upcoming: "emptyDriverFound", waiting: "emptySearching", past: "emptyPastPosts", cancelled: "emptyExpired" };
                const statusFor = (cat) =>
                  cat === "upcoming" ? { label: t("stDriverFound"), tone: "teal" }
                  : cat === "waiting" ? { label: t("stSearching"), tone: "amber" }
                  : cat === "past" ? { label: t("stRidePassed"), tone: "navy" }
                  : { label: t("stExpiredNoDriver"), tone: "grey" };
                return (
                  <>
                    {renderBookingTabs(groups, tab, setPostTab, labels)}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
                      {groups[tab].length === 0 && (
                        <div className="text-center py-8 lg:col-span-2">
                          <PackageSearch size={28} color={COLORS.line} className="mx-auto mb-2" />
                          <p style={{ color: COLORS.muted }} className="text-sm">{t(empties[tab])}</p>
                        </div>
                      )}
                      {groups[tab].map((p) => {
                        const cat = tab;
                        const actions = [
                          p.status === "matched" && (
                            <button key="chat" onClick={() => requireAuth(() => openChat(p.id, p.ownerName))} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="relative border rounded-full p-1.5" aria-label="chat">
                              <MessageCircle size={14} />
                              {hasUnreadMessages(p.id) && <span style={{ background: COLORS.coral }} className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white" />}
                            </button>
                          ),
                          cat === "waiting" && (
                            <button key="cx" onClick={() => requireAuth(() => cancelRiderPost(p.id))} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                              {t("cancel")}
                            </button>
                          ),
                          cat === "cancelled" && (
                            <button key="rm" onClick={() => requireAuth(() => cancelRiderPost(p.id))} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                              {t("remove")}
                            </button>
                          ),
                        ];
                        const extra = (
                          <>
                            {p.status === "matched" && p.ownerPhone && (
                              <a href={`tel:${p.ownerPhone}`} style={{ color: COLORS.teal }} className="text-xs font-bold mt-3 inline-block">
                                📞 {t("callOwner")}: {p.ownerPhone}
                              </a>
                            )}
                            {cat === "upcoming" && (
                              <>
                                <div className="mt-2">
                                  <RouteButton from={p.from} to={p.to} label={t("routeTraffic")} />
                                </div>
                                <p style={{ background: "#FDF1DE", color: "#8A5A08" }} className="text-xs rounded-lg px-3 py-2 mt-2">
                                  {t("idCheckReminder")}
                                </p>
                              </>
                            )}
                          </>
                        );
                        return renderBookingCard({ ...p, seats: p.seatsNeeded || 1, fare: p.offerPrice ?? p.budget ?? null, listedFare: p.offerPrice && p.budget ? p.budget : null }, "rider", {
                          person: p.status === "matched" ? p.ownerName : null,
                          personPhoto: p.status === "matched" ? p.ownerPhoto : null,
                          rating: p.status === "matched" && p.ownerName ? getAvgRating(p.ownerName)?.avg : null,
                          onRating: () => setViewingReviewsFor(p.ownerName),
                          status: statusFor(cat),
                          rideTs: p.timestamp || 0,
                          rideText: p.time || "",
                          isMuted: cat === "cancelled",
                          actions,
                          extra,
                        });
                      })}
                    </div>
                  </>
                );
              })()}
            </>
          )}

          <HowItWorksGuide
            title={t("guideRideTitle")}
            steps={t("guideRideSteps")}
            note={t("guideRideNoRide")}
            faqTitle={t("faqTitle")}
            faq={t("faq")}
          />
        </div>
      )}

      {screen === "owner" && !dataLoaded && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={22} className="animate-spin" color={COLORS.muted} />
        </div>
      )}

      {screen === "owner" && dataLoaded && (
        <div className="p-4 sm:p-6 max-w-2xl lg:max-w-5xl mx-auto">
          {totalEarnings > 0 && (
            <div style={{ background: COLORS.night }} className="rounded-2xl p-5 mb-6 flex items-center gap-4 shadow-md">
              <div style={{ background: COLORS.amber }} className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                <Wallet size={22} color={COLORS.night} />
              </div>
              <div>
                <p style={{ color: "rgba(255,255,255,0.7)" }} className="text-xs font-semibold">{t("totalEarnings")}</p>
                <p style={{ color: "white" }} className="text-2xl font-bold">₹{totalEarnings.toLocaleString("en-IN")}</p>
                <p style={{ color: "rgba(255,255,255,0.5)" }} className="text-[11px]">{t("fromCompletedRides")}</p>
              </div>
            </div>
          )}
          <div className="mb-4"><ModeToggle /></div>
          <NotifBanner />
          <SectionHeading icon={Car}>{t("postYourVehicle")}</SectionHeading>
          <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-2xl p-4 mb-8">
            <div className="flex gap-2 mb-3">
              {Object.entries(VEHICLE_META).map(([key, m]) => {
                const Icon = m.icon;
                const active = vform.type === key;
                return (
                  <button key={key} onClick={() => setVform({ ...vform, type: key })}
                    style={active ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold">
                    <Icon size={15} /> {m.label}
                  </button>
                );
              })}
            </div>
            {(() => {
              const field = (key, label, required, control, span) => (
                <div id={"vf-" + key} className={span ? "col-span-2" : ""}>
                  <label style={{ color: vErrors[key] ? "#B23A2E" : COLORS.charcoal }} className="block text-xs font-semibold mb-1">
                    {label} {required ? <span style={{ color: COLORS.coral }}>*</span> : <span style={{ color: COLORS.muted }} className="font-normal">({t("optional")})</span>}
                  </label>
                  <div style={{ boxShadow: vErrors[key] ? `0 0 0 1.5px ${COLORS.coral}` : "none" }} className="rounded-lg">{control}</div>
                  {vErrors[key] && <p style={{ color: "#B23A2E" }} className="text-[11px] mt-1 font-medium">{vErrors[key]}</p>}
                </div>
              );
              const inputCls = "w-full border rounded-lg px-3 py-2 text-sm outline-none bg-white";
              const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
              return (
                <>
                  <p style={{ color: COLORS.muted }} className="text-[11px] mb-2">{t("requiredNote")}</p>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    {field("from", t("from"), true, <LocationInput placeholder={t("from")} value={vform.from} onChange={(v) => setVField("from", v)} />)}
                    {field("to", t("to"), true, <LocationInput placeholder={t("to")} value={vform.to} onChange={(v) => setVField("to", v)} />)}
                    {field("date", t("lblDate"), true, <input type="date" min={today} value={vform.date} onChange={(e) => setVField("date", e.target.value)} style={{ borderColor: COLORS.line, color: vform.date ? COLORS.charcoal : COLORS.muted }} className={inputCls} />)}
                    {field("clock", t("lblTime"), true, <input type="time" value={vform.clock} onChange={(e) => setVField("clock", e.target.value)} style={{ borderColor: COLORS.line, color: vform.clock ? COLORS.charcoal : COLORS.muted }} className={inputCls} />)}
                    {field("seats", t("seats"), true, (
                      <div className="relative">
                        <input type="number" inputMode="numeric" min="1" max={maxSeatsFor(vform.type)} placeholder={`1–${maxSeatsFor(vform.type)}`} value={vform.seats} onChange={(e) => setVField("seats", e.target.value)} style={{ borderColor: COLORS.line }} className={inputCls + " pr-16"} />
                        <span style={{ color: COLORS.muted }} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none">{t("seats")}</span>
                      </div>
                    ))}
                    {field("price", t("pricePerSeat"), true, (
                      <div className="relative">
                        <input type="number" inputMode="numeric" min="1" max={mode === "local" ? MAX_FARE_LOCAL : MAX_FARE_OUTSTATION} placeholder={`₹ (max ${mode === "local" ? MAX_FARE_LOCAL : MAX_FARE_OUTSTATION})`} value={vform.price} onChange={(e) => setVField("price", e.target.value)} style={{ borderColor: COLORS.line }} className={inputCls + " pr-16"} />
                        <span style={{ color: COLORS.muted }} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none">{t("perSeatSuffix")}</span>
                      </div>
                    ))}
                    {field("vehicleName", t("lblVehicleName"), false, <input type="text" placeholder={t("vehicleNamePlaceholder")} value={vform.vehicleName} onChange={(e) => setVField("vehicleName", e.target.value)} style={{ borderColor: COLORS.line }} className={inputCls} />)}
                    {field("vehicleNumber", t("lblVehicleNumber"), false, <input type="text" placeholder={t("vehicleNumberPlaceholder")} value={vform.vehicleNumber} onChange={(e) => setVField("vehicleNumber", e.target.value)} style={{ borderColor: COLORS.line, textTransform: "uppercase" }} className={inputCls} />)}
                    {field("duration", t("lblDuration"), false, <input type="text" placeholder={t("durationPlaceholder")} value={vform.duration} onChange={(e) => setVField("duration", e.target.value)} style={{ borderColor: COLORS.line }} className={inputCls} />, true)}
                  </div>
                </>
              );
            })()}
            <p style={{ color: COLORS.muted }} className="text-[11px] -mt-2 mb-3">{t("durationHint")}</p>
            <div style={{ borderColor: repeat.on ? COLORS.amber : COLORS.line, background: repeat.on ? "#FDF6EA" : "white" }} className="border rounded-xl p-3 mb-3">
              <label style={{ color: COLORS.charcoal }} className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input type="checkbox" checked={repeat.on} onChange={(e) => setRepeat({ ...repeat, on: e.target.checked })} className="w-4 h-4 accent-amber-500" />
                🔁 {t("repeatLabel")}
              </label>
              <p style={{ color: COLORS.muted }} className="text-[11px] mt-1 ml-6">{t("repeatHint")}</p>
              {repeat.on && (
                <div className="mt-2 ml-6">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {WEEKDAY_ORDER.map((d) => {
                      const on = repeat.days.includes(d);
                      return (
                        <button key={d} type="button"
                          onClick={() => setRepeat({ ...repeat, days: on ? repeat.days.filter((x) => x !== d) : [...repeat.days, d] })}
                          style={on ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg min-w-[44px]">
                          {WEEKDAY_LABELS[lang === "hi" ? "hi" : "en"][d]}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 mb-2">
                    {[1, 2].map((w) => (
                      <button key={w} type="button" onClick={() => setRepeat({ ...repeat, weeks: w })}
                        style={repeat.weeks === w ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg">
                        {t(w === 1 ? "repeatWeeks1" : "repeatWeeks2")}
                      </button>
                    ))}
                  </div>
                  {vform.date && (() => {
                    const n = vform.clock
                      ? repeatDates(vform.date, repeat.days, repeat.weeks).filter((d) => new Date(`${d}T${vform.clock}`).getTime() >= Date.now() - 5 * 60 * 1000).length
                      : repeatDates(vform.date, repeat.days, repeat.weeks).length;
                    return <p style={{ color: n ? "#1F6F63" : "#B23A2E" }} className="text-xs font-bold">{n ? t("repeatPreview").replace("{n}", n) : t("errRepeatDays")}</p>;
                  })()}
                </div>
              )}
            </div>
            <p style={{ color: COLORS.muted }} className="text-xs mb-3">{t("postingFor")} <b style={{ color: COLORS.charcoal }}>{mode === "local" ? t("local") : t("longDistance")}</b> {t("modeChangeNote")}</p>

            <p style={{ color: COLORS.charcoal }} className="text-xs font-semibold mb-1.5">{t("bookingTypeHeading")}</p>
            <div className="flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => setVform({ ...vform, instantBooking: false })}
                style={!vform.instantBooking ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg"
              >
                {t("approvalRequired")}
              </button>
              <button
                type="button"
                onClick={() => setVform({ ...vform, instantBooking: true })}
                style={vform.instantBooking ? { background: COLORS.teal, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
              >
                ⚡ {t("instantBooking")}
              </button>
            </div>
            <p style={{ color: COLORS.muted }} className="text-[11px] -mt-2 mb-3">{vform.instantBooking ? t("instantBookingHint") : t("approvalRequiredHint")}</p>

            <p style={{ color: COLORS.charcoal }} className="text-xs font-semibold mb-1.5">{t("routeType")}</p>
            <div className="flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => setVform({ ...vform, routeType: "direct" })}
                style={vform.routeType === "direct" ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg"
              >
                {t("direct")}
              </button>
              <button
                type="button"
                onClick={() => setVform({ ...vform, routeType: "multi" })}
                style={vform.routeType === "multi" ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg"
              >
                {t("multiStop")}
              </button>
            </div>

            {vform.routeType === "multi" && (
              <div className="mb-4">
                <p style={{ color: COLORS.muted }} className="text-xs mb-2">
                  {t("stopsInstructions").replace("{from}", vform.from || t("from")).replace("{to}", vform.to || t("to"))}
                </p>
                <div className="space-y-2 mb-2">
                  {vform.stops.map((s, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <div className="flex-1">
                        <LocationInput placeholder={`Stop ${i + 1} naam`} value={s.name} onChange={(v) => updateStop(i, "name", v)} />
                      </div>
                      <input
                        type="number"
                        placeholder="₹ fare"
                        value={s.price}
                        onChange={(e) => updateStop(i, "price", e.target.value)}
                        style={{ borderColor: COLORS.line }}
                        className="w-20 border rounded-lg px-2 py-2 text-sm outline-none"
                      />
                      <button type="button" onClick={() => removeStop(i)} style={{ color: COLORS.coral }}>
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addStop} style={{ color: COLORS.night, borderColor: COLORS.line }} className="text-xs font-semibold border rounded-lg px-3 py-1.5">
                  {t("addStop")}
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2 mb-3">
              {[
                { key: "womenOnly", label: t("womenOnly") },
                { key: "nonSmoker", label: t("nonSmoker") },
                { key: "ac", label: t("ac") },
                { key: "luggage", label: t("luggage") },
              ].map((tag) => (
                <button
                  key={tag.key}
                  type="button"
                  onClick={() => setVform({ ...vform, tags: { ...vform.tags, [tag.key]: !vform.tags[tag.key] } })}
                  style={vform.tags[tag.key] ? { background: COLORS.teal, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-full"
                >
                  {tag.label}
                </button>
              ))}
            </div>
            <p style={{ color: COLORS.muted }} className="text-[11px] text-center mb-2">{t("costSharingNotice")}</p>
            <button onClick={() => requireAuth(postVehicle)} disabled={syncing} style={{ background: COLORS.amber, color: COLORS.night }} className="w-full flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-bold disabled:opacity-50 shadow-md">
              {syncing ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} {t("postVehicle")}
            </button>
          </div>

          <SectionHeading icon={UsersIcon} size="sm">{t("ridersLookingForRide")}</SectionHeading>
          {/* Filters: pickup / drop / date */}
          <div style={{ borderColor: COLORS.line }} className="bg-white border rounded-2xl p-3 mb-3">
            <div className="grid grid-cols-2 gap-2 mb-2">
              <input type="text" value={ownerFilter.from} onChange={(e) => setOwnerFilter({ ...ownerFilter, from: e.target.value })} placeholder={t("filterPickup")} style={{ borderColor: COLORS.line }} className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
              <input type="text" value={ownerFilter.to} onChange={(e) => setOwnerFilter({ ...ownerFilter, to: e.target.value })} placeholder={t("filterDrop")} style={{ borderColor: COLORS.line }} className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {[["all", "dayAll"], ["today", "dayToday"], ["tomorrow", "dayTomorrow"], ["week", "dayWeek"]].map(([k, label]) => {
                const on = ownerFilter.day === k;
                return (
                  <button key={k} onClick={() => setOwnerFilter({ ...ownerFilter, day: k })} style={on ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.charcoal }} className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold">
                    {t(label)}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between mt-2">
              <p style={{ color: COLORS.muted }} className="text-xs">{t("ridersCount").replace("{n}", openRiderPostsForOwner.length)}</p>
              {(ownerFilter.from || ownerFilter.to || ownerFilter.day !== "all") && (
                <button onClick={() => setOwnerFilter({ from: "", to: "", day: "all" })} style={{ color: COLORS.teal }} className="text-xs font-bold">{t("clearFilters")}</button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
            {openRiderPostsForOwner.length === 0 && (
              <div className="text-center py-6 lg:col-span-2">
                <UsersIcon size={28} color={COLORS.line} className="mx-auto mb-2" />
                <p style={{ color: COLORS.muted }} className="text-sm">{ownerFilter.from || ownerFilter.to || ownerFilter.day !== "all" ? t("noRidersMatch") : t("noRidersSearching")}</p>
              </div>
            )}
            {openRiderPostsForOwner.map((p) => {
              const isMyMatch = p.status === "matched" && p.ownerId === user?.uid;
              const seats = p.seatsNeeded || 1;
              const d = p.timestamp ? new Date(p.timestamp) : null;
              const locale = lang === "hi" ? "hi-IN" : "en-IN";
              const timeText = d ? d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" }) : "";
              const dayText = d ? formatRideTime(p.timestamp, "").split(",")[0] : p.time || t("dateNotSet");
              const price = isMyMatch ? p.offerPrice : p.budget;
              return (
                <div key={p.id} style={{ borderColor: isMyMatch ? COLORS.teal : COLORS.line }} className="bg-white border shadow-sm rounded-2xl overflow-hidden">
                  <div className="flex gap-3 px-4 pt-4 pb-3">
                    <div className="w-16 shrink-0">
                      <p style={{ color: COLORS.night }} className="text-base font-bold leading-tight">{timeText || "—"}</p>
                      <p style={{ color: COLORS.muted }} className="text-[11px] font-semibold mt-0.5">{dayText}</p>
                    </div>
                    <div className="flex-1 min-w-0 flex gap-2">
                      <div className="flex flex-col items-center pt-1.5">
                        <span style={{ borderColor: COLORS.night }} className="w-2.5 h-2.5 rounded-full border-2" />
                        <span style={{ background: COLORS.night }} className="w-0.5 flex-1 my-1 min-h-[18px]" />
                        <span style={{ borderColor: COLORS.night }} className="w-2.5 h-2.5 rounded-full border-2" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <p style={{ color: COLORS.night }} className="text-sm font-bold leading-snug break-words">{p.from}</p>
                        <p style={{ color: COLORS.night }} className="text-sm font-bold leading-snug break-words">{p.to}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {price ? (
                        <>
                          <p style={{ color: COLORS.night }} className="text-base font-bold">₹{price}</p>
                          <p style={{ color: COLORS.muted }} className="text-[10px] font-semibold">{isMyMatch ? t("yourOffer") : t("riderBudget")} {t("perSeatShort")}</p>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div style={{ borderColor: COLORS.line }} className="flex items-center justify-between gap-2 px-4 py-2.5 border-t">
                    <div className="flex items-center gap-2 min-w-0">
                      <div style={{ background: COLORS.night }} className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 overflow-hidden text-white text-xs font-bold">
                        {p.riderPhoto ? <img src={p.riderPhoto} alt="" className="w-full h-full object-cover" /> : (p.riderName || "?").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold truncate">{p.riderName}</p>
                        <p style={{ color: COLORS.muted }} className="text-[11px] flex items-center gap-1">
                          {getAvgRating(p.riderName) && (
                            <button onClick={() => setViewingReviewsFor(p.riderName)} className="inline-flex items-center gap-0.5">
                              <Star size={10} fill={COLORS.amber} color={COLORS.amber} /> {getAvgRating(p.riderName).avg} ·
                            </button>
                          )}
                          {seats} {seats > 1 ? t("seatMany") : t("seatOne")}
                        </p>
                      </div>
                    </div>
                    {p.status === "open" ? (
                      <button onClick={() => requireAuth(() => startOffer(p))} disabled={syncing} style={{ background: COLORS.amber, color: COLORS.night }} className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-lg disabled:opacity-50">
                        {t("offerRide")}
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <button onClick={() => requireAuth(() => openChat(p.id, p.riderName))} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="relative border rounded-full p-1.5" aria-label="chat">
                          <MessageCircle size={14} />
                          {hasUnreadMessages(p.id) && <span style={{ background: COLORS.coral }} className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white" />}
                        </button>
                        <Badge status={p.status} lang={lang} />
                      </div>
                    )}
                  </div>
                  {isMyMatch && (
                    <div className="px-4 pb-3">
                      {p.riderPhone && (
                        <a href={`tel:${p.riderPhone}`} style={{ color: COLORS.teal }} className="text-xs font-bold inline-block">
                          📞 {t("callRider")}: {p.riderPhone}
                        </a>
                      )}
                      <div className="mt-2">
                        <RouteButton from={p.from} to={p.to} label={t("routeTraffic")} />
                      </div>
                      <p style={{ background: "#FDF1DE", color: "#8A5A08" }} className="text-xs rounded-lg px-3 py-2 mt-2">
                        {t("idCheckReminder")}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {(() => {
            const now = Date.now();
            const soon = vehicles
              .filter((v) => v.owner === name && v.timestamp && v.timestamp > now && v.timestamp - now < 12 * 60 * 60 * 1000)
              .sort((a, b) => a.timestamp - b.timestamp);
            if (soon.length === 0) return null;
            return (
              <div style={{ background: "#FDF1DE", borderColor: "#F4D9AE" }} className="border rounded-xl px-4 py-3 mb-5">
                <p style={{ color: COLORS.night }} className="text-sm font-bold flex items-center gap-1.5">
                  <Navigation size={14} /> {t("trafficReminderTitle")}
                </p>
                <p style={{ color: "#8A5A08" }} className="text-xs mt-1 mb-2">{t("trafficReminderText")}</p>
                <div className="space-y-2">
                  {soon.map((v) => (
                    <div key={v.id} className="flex items-center justify-between gap-2 flex-wrap">
                      <span style={{ color: COLORS.charcoal }} className="text-xs font-semibold">{v.from} → {v.to} · {v.time}</span>
                      <RouteButton from={v.from} to={v.to} stops={v.stops} label={t("routeTraffic")} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          <SectionHeading icon={Inbox} size="sm">{t("incomingRequests")}</SectionHeading>
          {(() => {
            const groups = groupBookings(incoming);
            const tab = pickTab(ownerTab, groups);
            return (
              <>
                {renderBookingTabs(groups, tab, setOwnerTab)}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
                  {groups[tab].length === 0 && (
                    <div className="text-center py-8 lg:col-span-2">
                      <Inbox size={28} color={COLORS.line} className="mx-auto mb-2" />
                      <p style={{ color: COLORS.muted }} className="text-sm">{t(emptyLabel[tab])}</p>
                    </div>
                  )}
                  {groups[tab].map((r) => {
                    const cat = bookingCategory(r);
                    const veh = vehicles.find((v) => v.id === r.vehicleId);
                    const chatBtn = (
                      <button key="chat" onClick={() => requireAuth(() => openChat(r.id, r.riderName))} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="relative border rounded-full p-1.5" aria-label="chat">
                        <MessageCircle size={14} />
                        {hasUnreadMessages(r.id) && <span style={{ background: COLORS.coral }} className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white" />}
                      </button>
                    );
                    let actions = [chatBtn];
                    if (cat === "waiting") {
                      actions = actions.concat([
                        <button key="acc" onClick={() => requireAuth(() => respond(r.id, "accepted"))} disabled={syncing} style={{ background: COLORS.teal, color: "white" }} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-50">
                          <Check size={13} /> {t("btnAccept")}
                        </button>,
                        <button key="rej" onClick={() => requireAuth(() => respond(r.id, "rejected"))} disabled={syncing} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="flex items-center gap-1 border text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-50">
                          <X size={13} /> {t("btnDecline")}
                        </button>,
                      ]);
                    } else if (r.status === "accepted") {
                      actions = actions.concat([
                        <button key="done" onClick={() => requireAuth(() => respond(r.id, "completed"))} disabled={syncing} style={{ background: COLORS.teal, color: "white" }} className="text-xs font-bold px-2.5 py-1.5 rounded-lg disabled:opacity-50">
                          {t("rideDone")}
                        </button>,
                        <button key="ns" onClick={() => requireAuth(() => respond(r.id, "noshow"))} disabled={syncing} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border text-xs font-bold px-2.5 py-1.5 rounded-lg disabled:opacity-50">
                          {t("noShow")}
                        </button>,
                        cat === "upcoming" && (
                          <button key="cx" onClick={() => requireAuth(() => cancelRequest(r.id))} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                            {t("cancel")}
                          </button>
                        ),
                      ]);
                    } else if (r.status === "completed" && !hasReviewed(r.id)) {
                      actions = actions.concat([
                        <button key="rate" onClick={() => requireAuth(() => setActiveReview({ requestId: r.id, revieweeName: r.riderName }))} style={{ background: COLORS.amber, color: COLORS.night }} className="text-xs font-bold px-2.5 py-1.5 rounded-lg">
                          {t("rateRider")}
                        </button>,
                      ]);
                    }
                    const extra = (
                      <>
                        {["accepted", "completed"].includes(r.status) && r.riderPhone && cat !== "cancelled" && (
                          <a href={`tel:${r.riderPhone}`} style={{ color: COLORS.teal }} className="text-xs font-bold mt-3 inline-block">
                            📞 {t("callRider")}: {r.riderPhone}
                          </a>
                        )}
                        {cat === "upcoming" && (
                          <>
                            <div className="mt-2">
                              <RouteButton from={veh?.from || r.from} to={veh?.to || r.to} stops={veh?.stops} label={t("routeTraffic")} />
                            </div>
                            <p style={{ background: "#FDF1DE", color: "#8A5A08" }} className="text-xs rounded-lg px-3 py-2 mt-2">
                              {t("idCheckReminder")}
                            </p>
                          </>
                        )}
                      </>
                    );
                    return renderBookingCard(r, "owner", {
                      person: r.riderName,
                      personPhoto: r.riderPhoto,
                      rating: getAvgRating(r.riderName)?.avg,
                      onRating: () => setViewingReviewsFor(r.riderName),
                      actions,
                      extra,
                    });
                  })}
                </div>
              </>
            );
          })()}

          <SectionHeading icon={Car} size="sm">{t("myPostedVehicles")}</SectionHeading>
          {(() => {
            const VKEYS = ["open", "full", "past"];
            const grace = 60 * 60 * 1000;
            const groups = { open: [], full: [], past: [] };
            vehicles.filter((v) => v.owner === name).forEach((v) => {
              if (v.timestamp && v.timestamp < Date.now() - grace) groups.past.push(v);
              else if (Number(v.seats) <= 0) groups.full.push(v);
              else groups.open.push(v);
            });
            const k = (v) => v.timestamp || 0;
            groups.open.sort((a, b) => (k(a) || 9e15) - (k(b) || 9e15));
            groups.full.sort((a, b) => (k(a) || 9e15) - (k(b) || 9e15));
            groups.past.sort((a, b) => k(b) - k(a));
            const tab = vehTab && groups[vehTab] ? vehTab : VKEYS.find((x) => groups[x].length) || "open";
            const labels = { open: "tabOpenSeats", full: "tabFull", past: "tabPast" };
            const empties = { open: "emptyOpenSeats", full: "emptyFull", past: "emptyPastVehicles" };
            return (
              <>
                {renderBookingTabs(groups, tab, setVehTab, labels, VKEYS)}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
                  {groups[tab].length === 0 && (
                    <div className="text-center py-8 lg:col-span-2">
                      <Car size={28} color={COLORS.line} className="mx-auto mb-2" />
                      <p style={{ color: COLORS.muted }} className="text-sm">{t(empties[tab])}</p>
                    </div>
                  )}
                  {groups[tab].map((v) => {
                    const total = Number(v.totalSeats || v.seats) || 0;
                    const left = Math.max(0, Number(v.seats) || 0);
                    const st = tab === "past" ? { label: t("stRideOver"), tone: "grey" }
                      : tab === "full" ? { label: t("stFull"), tone: "navy" }
                      : { label: t("stSeatsLeft").replace("{n}", left).replace("{t}", total), tone: "teal" };
                    const tone = STATUS_STYLE[st.tone];
                    const VIcon = VEHICLE_META[v.type]?.icon || Car;
                    const vReqs = requests.filter((r) => r.vehicleId === v.id);
                    const booked = vReqs.filter((r) => ["accepted", "completed"].includes(r.status)).reduce((a, r) => a + (Number(r.seats) || 1), 0);
                    const pending = tab === "past" ? 0 : vReqs.filter((r) => r.status === "pending").length;
                    return (
                      <div key={v.id} style={{ borderColor: COLORS.line, opacity: tab === "past" ? 0.8 : 1 }} className="bg-white border shadow-sm rounded-2xl overflow-hidden">
                        <div style={{ background: tone.bg }} className="flex items-center justify-between gap-2 px-4 py-2">
                          <span style={{ color: tone.fg }} className="flex items-center gap-1.5 text-xs font-bold">
                            {tab === "open" ? <UsersIcon size={13} /> : <tone.Icon size={13} />} {st.label}
                          </span>
                          <span style={{ color: tone.fg }} className="flex items-center gap-1 text-xs font-semibold">
                            <Clock size={12} /> {formatRideTime(v.timestamp, v.time)}
                          </span>
                        </div>
                        <div className="px-4 pt-3 pb-3">
                          <div className="flex items-start gap-3">
                            <div style={{ background: "#F3EFE6" }} className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                              <VIcon size={17} color={COLORS.night} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p style={{ color: COLORS.night }} className="text-sm font-bold leading-snug break-words">
                                {v.from} <ArrowRight size={13} className="inline -mt-0.5" /> {v.to}
                              </p>
                              {(v.vehicleName || v.vehicleNumber) && (
                                <p style={{ color: COLORS.muted }} className="text-xs mt-0.5">
                                  {[v.vehicleName, v.vehicleNumber].filter(Boolean).join(" · ")}
                                </p>
                              )}
                            </div>
                          </div>
                          <div style={{ borderColor: COLORS.line }} className="flex items-center justify-between gap-2 mt-3 pt-3 border-t flex-wrap">
                            <div className="text-xs flex items-center gap-1.5 flex-wrap" style={{ color: COLORS.muted }}>
                              <span style={{ color: COLORS.charcoal }} className="font-semibold">₹{v.price}</span> {t("perSeat")}
                              {booked > 0 && <span>· {t("bookedCount").replace("{n}", booked)}</span>}
                              {pending > 0 && (
                                <span style={{ background: "#FDF1DE", color: "#8A5A08" }} className="font-bold px-2 py-0.5 rounded-full">
                                  {t("newRequestsCount").replace("{n}", pending)}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {tab === "open" && (
                                <button onClick={() => shareRide(v)} style={{ background: "#25D366", color: "white" }} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold">
                                  <Share size={12} /> {t("shareRide")}
                                </button>
                              )}
                              <button onClick={() => requireAuth(() => deleteVehicle(v.id))} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                                {t("remove")}
                              </button>
                            </div>
                          </div>
                          {tab !== "past" && (
                            <div className="mt-2">
                              <RouteButton from={v.from} to={v.to} stops={v.stops} label={t("routeTraffic")} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}

          <HowItWorksGuide
            title={t("guideDriveTitle")}
            steps={t("guideDriveSteps")}
            note={t("guideDriveRiders")}
            faqTitle={t("faqTitle")}
            faq={t("faq")}
          />
        </div>
      )}

      {screen === "privacy" && (
        <div className="p-4 sm:p-6 max-w-2xl mx-auto">
          <button onClick={() => setScreen("landing")} style={{ color: COLORS.muted }} className="text-sm mb-4">{t("goBack")}</button>
          <h2 style={{ color: COLORS.night }} className="text-xl font-bold mb-1">Privacy Policy</h2>
          <p style={{ color: COLORS.muted }} className="text-xs mb-6">Last updated: December 2026</p>

          <div style={{ color: COLORS.charcoal }} className="text-sm space-y-4 leading-relaxed">
            <p>
              Margshri ("we", "the app") connects riders and vehicle owners so they can share rides. This policy explains
              what information we collect, why, and how you can control it.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">What we collect</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><b>From Google Sign-In:</b> your name, email address, and profile photo.</li>
              <li><b>Phone number:</b> only if you choose to add one — it's shown to the other party only after a booking is accepted.</li>
              <li><b>Ride/vehicle details:</b> pickup and drop locations, dates, times, prices, and seats you post or search for.</li>
              <li><b>Chat messages</b> you send within the app to coordinate a ride.</li>
              <li><b>Ratings, reviews, and complaints</b> you submit about other users.</li>
              <li><b>Location text</b> you type is sent to OpenStreetMap's free search service (Nominatim) to show address suggestions — no background location tracking happens; we only use what you type.</li>
            </ul>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">How we use it</h3>
            <p>
              Solely to run the app's core purpose: matching riders with vehicle owners, letting you communicate, and
              building trust through ratings/reliability scores. We do not sell your data, and we do not show ads.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Where it's stored</h3>
            <p>
              All data is stored on Google Firebase (Firestore Database and Firebase Authentication), a cloud service
              operated by Google. Firebase applies its own security and infrastructure protections. We do not run our
              own separate servers.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Who can see what</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Your name, photo, and posted rides/requests are visible to anyone browsing the app (this is needed for the ride-matching feature to work).</li>
              <li>Your phone number is only revealed to the specific rider/owner once a booking between you is accepted.</li>
              <li>The app's admin can view all bookings, vehicles, and complaints to resolve disputes and keep the platform safe.</li>
            </ul>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Your choices</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>You can remove your own vehicle listings or open ride requests at any time from your dashboard.</li>
              <li>You can cancel a booking you made.</li>
              <li>To request full deletion of your account and associated data, email the admin (see Contact below) from the same email you used to log in.</li>
            </ul>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Ads and measurement</h3>
            <p>
              We advertise on Facebook and Instagram. If you fill a Margshri form inside a Meta ad, we receive the name, phone number and answers you give there, and use them only to contact you about Margshri. We do not sell or share them. This website may use the Meta Pixel, which tells Meta when someone who saw our ad visits, signs in or posts a ride, so we can measure our ads. When you are signed in, the Pixel also sends your email, mobile number and first name in hashed (scrambled) form so Meta can match the visit to an ad; Meta does not receive the readable email, number or name from us. You can control ad tracking in your Facebook/Instagram ad settings and your browser settings. To delete your lead details, email us.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Children</h3>
            <p>This app is not intended for anyone under 18 without a parent or guardian's involvement.</p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Changes</h3>
            <p>We may update this policy as the app evolves. Continuing to use the app after a change means you accept the update.</p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Contact</h3>
            <p>Questions or deletion requests: <a href={`mailto:${ADMIN_EMAILS[0]}`} style={{ color: COLORS.teal }} className="font-semibold">{ADMIN_EMAILS[0]}</a></p>
          </div>
        </div>
      )}

      {screen === "terms" && (
        <div className="p-4 sm:p-6 max-w-2xl mx-auto">
          <button onClick={() => setScreen("landing")} style={{ color: COLORS.muted }} className="text-sm mb-4">{t("goBack")}</button>
          <h2 style={{ color: COLORS.night }} className="text-xl font-bold mb-1">Terms of Service</h2>
          <p style={{ color: COLORS.muted }} className="text-xs mb-6">Last updated: September 2026</p>

          <div style={{ color: COLORS.charcoal }} className="text-sm space-y-4 leading-relaxed">
            <p>
              By using Margshri, you agree to these terms. Please read them along with our Privacy Policy and Safety
              Disclaimer.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">What Margshri is</h3>
            <p>
              Margshri is a platform that lets vehicle owners post rides (bike, car, or bus — local or long-distance)
              and lets riders find and request seats, or post their own ride requests. We only provide the matching,
              chat, and rating tools — the actual ride, any payment, and the arrangement between rider and owner
              happens entirely outside the app, directly between the two of you.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">No identity verification</h3>
            <p>
              We do not verify anyone's government ID, driving license, vehicle documents, or background. Names,
              phone numbers, and photos are exactly as the user entered them. Always verify who you're meeting
              yourself before a ride.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Payments</h3>
            <p>
              Margshri does not process, hold, or guarantee any payment. Any fare shown in the app is only what the
              vehicle owner has stated — the actual payment (cash, UPI, etc.) is a private matter between rider and
              owner.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Your responsibilities</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Give accurate information when posting a vehicle, a request, or your profile.</li>
              <li>Behave respectfully towards other users — harassment, abuse, or unsafe driving is not tolerated.</li>
              <li>Do not use the app for any illegal purpose.</li>
              <li>You must be 18 or older, or use the app with a parent/guardian's involvement.</li>
            </ul>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Reporting & enforcement</h3>
            <p>
              You can report a user via the flag icon in chat. The admin may investigate, warn, or permanently block
              any account found violating these terms or behaving unsafely, at their sole discretion.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Limitation of liability</h3>
            <p>
              Margshri is provided "as is". We are not liable for any accident, injury, loss, theft, dispute,
              financial loss, or damage arising from a ride, a payment, or any interaction between users. You use
              this app, and any ride arranged through it, entirely at your own risk.
            </p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Changes to the service</h3>
            <p>We may add, change, or remove features at any time, and may suspend the service without notice.</p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Governing law</h3>
            <p>These terms are governed by the laws of India.</p>

            <h3 style={{ color: COLORS.night }} className="font-bold text-base mt-5">Contact</h3>
            <p>Questions about these terms: <a href={`mailto:${ADMIN_EMAILS[0]}`} style={{ color: COLORS.teal }} className="font-semibold">{ADMIN_EMAILS[0]}</a></p>
          </div>
        </div>
      )}

      {screen === "admin" && isAdmin && (
        <div className="p-4 sm:p-6 max-w-3xl lg:max-w-6xl mx-auto">
          <div className="flex items-center gap-2 mb-5">
            <LayoutDashboard size={20} color={COLORS.night} />
            <h2 style={{ color: COLORS.night }} className="text-lg font-bold">{t("adminPanel")}</h2>
          </div>

          <div className="flex gap-2 mb-5 flex-wrap">
            {[
              { key: "overview", label: t("overview") },
              { key: "vehicles", label: `${t("vehiclesTab")} (${vehicles.length})` },
              { key: "bookings", label: `${t("bookingsTab")} (${requests.length})` },
              { key: "complaints", label: `${t("complaintsTab")} (${complaints.filter((c) => c.status === "open").length})` },
              { key: "blocked", label: `${t("blockedTab")} (${blockedUsers.length})` },
              { key: "feedback", label: `${t("feedbackTab")} (${appFeedback.length})` },
              { key: "users", label: `${t("usersTab")} (${allUsers.length})` },
              { key: "leads", label: `${t("leadsTab")} (${leads.filter((l) => l.status === "new").length} ${t("leadNewShort")})` },
              { key: "settings", label: t("settingsTab") },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setAdminTab(tab.key)}
                style={adminTab === tab.key ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {adminTab === "overview" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: t("totalVehicles"), value: vehicles.length },
                { label: t("totalBookings"), value: requests.length },
                { label: t("ridesCompleted"), value: requests.filter((r) => r.status === "completed").length, sub: t("ridesCompletedSub").replace("{n}", requests.filter((r) => r.status === "completed").reduce((a, r) => a + (Number(r.seats) || 1), 0)), tone: "teal" },
                { label: t("ridesDoneUnmarked"), value: requests.filter((r) => r.status === "accepted" && r.rideTimestamp && r.rideTimestamp < Date.now()).length, sub: t("ridesDoneUnmarkedSub") },
                { label: t("ridesUpcomingConfirmed"), value: requests.filter((r) => r.status === "accepted" && (!r.rideTimestamp || r.rideTimestamp >= Date.now())).length },
                { label: t("ridesCancelledDeclined"), value: requests.filter((r) => ["rejected", "cancelled", "noshow"].includes(r.status)).length },
                { label: t("openRiderRequests"), value: riderPosts.filter((p) => p.status === "open" && (!p.timestamp || p.timestamp >= Date.now() - 12 * 60 * 60 * 1000)).length },
                { label: t("missedRiderRequests"), value: riderPosts.filter((p) => p.status === "open" && p.timestamp && p.timestamp < Date.now() - 12 * 60 * 60 * 1000 && p.timestamp >= Date.now() - 30 * 24 * 60 * 60 * 1000).length },
                { label: t("openComplaints"), value: complaints.filter((c) => c.status === "open").length },
                { label: t("blockedUsers"), value: blockedUsers.length },
                { label: t("totalReviews"), value: reviews.length },
                { label: t("totalUsers"), value: allUsers.length },
                { label: t("usersAlertsOn"), value: `${allUsers.filter((u) => u.notif === "on").length} / ${allUsers.length}`, sub: t("usersAlertsOnSub").replace("{b}", allUsers.filter((u) => ["blocked", "inapp", "ios_browser", "unsupported"].includes(u.notif)).length).replace("{n}", allUsers.filter((u) => !u.notif || u.notif === "off").length) },
              ].map((s, i) => (
                <div key={i} style={{ borderColor: s.tone === "teal" ? COLORS.teal : COLORS.line, background: s.tone === "teal" ? "#EEF7F5" : "white" }} className="border shadow-sm rounded-xl p-4 text-center">
                  <p style={{ color: s.tone === "teal" ? COLORS.teal : COLORS.night }} className="text-2xl font-bold">{s.value}</p>
                  <p style={{ color: COLORS.muted }} className="text-xs mt-1">{s.label}</p>
                  {s.sub && <p style={{ color: COLORS.muted }} className="text-[10px] mt-0.5 leading-tight">{s.sub}</p>}
                </div>
              ))}
            </div>
          )}

          {adminTab === "overview" && (
            <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl p-4 mt-4">
              <p style={{ color: COLORS.night }} className="text-sm font-bold">{t("rsTitle")}</p>
              <p style={{ color: COLORS.muted }} className="text-[11px] mb-3">{t("rsHint")}</p>
              {routeSummary.length === 0 ? (
                <p style={{ color: COLORS.muted }} className="text-sm">{t("rsEmpty")}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ color: COLORS.muted }} className="text-left">
                        <th className="py-1.5 pr-3 font-semibold">{t("rsRoute")}</th>
                        <th className="py-1.5 px-2 font-semibold text-center">{t("rsDrivers")}</th>
                        <th className="py-1.5 px-2 font-semibold text-center">{t("rsRides")}</th>
                        <th className="py-1.5 px-2 font-semibold text-center">{t("rsFare")}</th>
                        <th className="py-1.5 px-2 font-semibold text-center">{t("rsRiders")}</th>
                        <th className="py-1.5 px-2 font-semibold text-center">{t("rsMissed")}</th>
                        <th className="py-1.5 px-2 font-semibold text-center">{t("rsBookings")}</th>
                        <th className="py-1.5 px-2 font-semibold text-center">{t("rsDone")}</th>
                        <th className="py-1.5 pl-2 font-semibold">{t("rsAction")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {routeSummary.slice(0, 30).map((r) => {
                        const sig = {
                          match: { bg: "#E3F3EF", fg: COLORS.teal, label: t("rsMatch") },
                          needRiders: { bg: "#FDF1DE", fg: "#8A5A0B", label: t("rsNeedRiders") },
                          needDrivers: { bg: "#FBE9E7", fg: COLORS.coral, label: t("rsNeedDrivers") },
                          quiet: { bg: "#F3EFE6", fg: COLORS.muted, label: "—" },
                        }[r.signal];
                        return (
                          <tr key={r.key} style={{ borderColor: COLORS.line }} className="border-t">
                            <td style={{ color: COLORS.charcoal }} className="py-2 pr-3 font-semibold">{r.from} → {r.to}</td>
                            <td className="py-2 px-2 text-center font-bold">{r.drivers}</td>
                            <td className="py-2 px-2 text-center">{r.rides}<span style={{ color: COLORS.muted }}> ({r.seats})</span></td>
                            <td className="py-2 px-2 text-center whitespace-nowrap">
                              {r.fareAvg ? (
                                <>
                                  ₹{r.fareAvg}
                                  {r.fareMin !== r.fareMax && <span style={{ color: COLORS.muted }}> (₹{r.fareMin}–{r.fareMax})</span>}
                                </>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="py-2 px-2 text-center font-bold">{r.riders}</td>
                            <td style={{ color: r.missed ? COLORS.coral : COLORS.charcoal }} className="py-2 px-2 text-center font-bold">{r.missed}</td>
                            <td className="py-2 px-2 text-center">{r.bookings}</td>
                            <td style={{ color: r.done ? COLORS.teal : COLORS.charcoal }} className="py-2 px-2 text-center font-bold">{r.done}</td>
                            <td className="py-2 pl-2">
                              <span style={{ background: sig.bg, color: sig.fg }} className="text-[10px] font-bold px-2 py-0.5 rounded whitespace-nowrap">{sig.label}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {adminTab === "vehicles" && (
            <div>
              {vehicles.length > 0 && (
                <button onClick={clearAllVehicles} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-3 py-1.5 text-xs font-semibold mb-3">
                  {t("clearAllVehicles")}
                </button>
              )}
              <div className="space-y-2">
                {vehicles.length === 0 && <p style={{ color: COLORS.muted }} className="text-sm">{t("noVehiclesAdmin")}</p>}
                {vehicles.map((v) => (
                  <div key={v.id} style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl px-4 py-3 flex justify-between items-center">
                    <div>
                      <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{v.owner} {v.ownerPhone && <span style={{ color: COLORS.muted }} className="font-normal">· {v.ownerPhone}</span>}</p>
                      <p style={{ color: COLORS.muted }} className="text-xs">{v.from} → {v.to} · {v.time} · {v.seats} of {v.totalSeats || v.seats} seats · {v.mode}</p>
                    </div>
                    <button onClick={() => deleteVehicle(v.id)} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold shrink-0">
                      {t("remove")}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === "bookings" && (
            <div>
              {requests.length > 0 && (
                <button onClick={clearAllBookings} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-3 py-1.5 text-xs font-semibold mb-3">
                  {t("clearAllBookings")}
                </button>
              )}
              <div className="space-y-2">
                {requests.length === 0 && <p style={{ color: COLORS.muted }} className="text-sm">{t("noBookingsAdmin")}</p>}
                {requests.map((r) => (
                  <div key={r.id} style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl px-4 py-3 flex justify-between items-center">
                    <div>
                      <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{r.riderName} → {r.owner}</p>
                      <p style={{ color: COLORS.muted }} className="text-xs">{r.from} → {r.to} · {r.seats || 1} seat(s)</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge status={r.status} lang={lang} />
                      {(r.status === "pending" || r.status === "accepted") && (
                        <button onClick={() => cancelRequest(r.id)} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-2 py-1 text-xs font-semibold">
                          {t("cancel")}
                        </button>
                      )}
                      <button onClick={() => deleteRequestAdmin(r.id)} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-2 py-1 text-xs font-semibold">
                        {t("delete")}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === "complaints" && (
            <div className="space-y-2">
              {complaints.length > 0 && (
                <button onClick={clearAllComplaints} style={{ color: COLORS.coral, borderColor: COLORS.line }} className="border rounded-lg px-3 py-1.5 text-xs font-semibold mb-1">
                  {t("clearAllComplaints")}
                </button>
              )}
              {complaints.length === 0 && <p style={{ color: COLORS.muted }} className="text-sm">{t("noComplaintsAdmin")}</p>}
              {complaints
                .slice()
                .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
                .map((c) => (
                  <div key={c.id} style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl px-4 py-3">
                    <div className="flex justify-between items-start mb-1">
                      <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{c.reporterName} → {c.aboutName}</p>
                      <span
                        style={c.status === "open" ? { background: "#FBE9E7", color: COLORS.coral } : { background: "#E4F3EF", color: COLORS.teal }}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0"
                      >
                        {c.status}
                      </span>
                    </div>
                    <p style={{ color: COLORS.muted }} className="text-xs mb-2">{c.message}</p>

                    <div className="flex flex-wrap gap-3 mb-2">
                      <div style={{ background: "#F3EFE6" }} className="rounded-lg px-2.5 py-1.5">
                        <p style={{ color: COLORS.muted }} className="text-[10px] font-semibold mb-0.5">{t("reporterLabel")}: {c.reporterName}</p>
                        <div className="flex gap-2">
                          {c.reporterPhone && <a href={`tel:${c.reporterPhone}`} style={{ color: COLORS.teal }} className="text-xs font-bold">📞 {c.reporterPhone}</a>}
                          {c.reporterEmail && <a href={`mailto:${c.reporterEmail}`} style={{ color: COLORS.teal }} className="text-xs font-bold">✉️ Email</a>}
                          {!c.reporterPhone && !c.reporterEmail && <span style={{ color: COLORS.muted }} className="text-xs">{t("noContactGiven")}</span>}
                        </div>
                      </div>
                      <div style={{ background: "#F3EFE6" }} className="rounded-lg px-2.5 py-1.5">
                        <p style={{ color: COLORS.muted }} className="text-[10px] font-semibold mb-0.5">{t("aboutLabel")}: {c.aboutName}</p>
                        {c.aboutPhone ? (
                          <a href={`tel:${c.aboutPhone}`} style={{ color: COLORS.teal }} className="text-xs font-bold">📞 {c.aboutPhone}</a>
                        ) : (
                          <span style={{ color: COLORS.muted }} className="text-xs">{t("phoneNotFound")}</span>
                        )}
                      </div>
                    </div>

                    {c.status === "open" ? (
                      <>
                        <textarea
                          value={resolutionDrafts[c.id] ?? ""}
                          onChange={(e) => setResolutionDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                          placeholder={t("resolutionPlaceholder")}
                          style={{ borderColor: COLORS.line }}
                          className="w-full border rounded-lg px-3 py-2 text-xs outline-none mb-2 resize-none"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <button onClick={() => resolveComplaint(c.id, resolutionDrafts[c.id])} style={{ background: COLORS.teal, color: "white" }} className="text-xs font-bold px-2.5 py-1.5 rounded-lg">
                            {t("markResolved")}
                          </button>
                          {c.aboutPhone && (
                            <button
                              onClick={() => {
                                setBlockEmailInput("");
                                setAdminTab("blocked");
                              }}
                              style={{ color: COLORS.coral, borderColor: COLORS.line }}
                              className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                            >
                              {t("goBlockUser")}
                            </button>
                          )}
                          <button onClick={() => deleteComplaint(c.id)} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                            {t("delete")}
                          </button>
                        </div>
                      </>
                    ) : (
                      <div>
                        {c.resolutionNote && (
                          <p style={{ color: COLORS.charcoal, background: "#E4F3EF" }} className="text-xs rounded-lg px-3 py-2 mb-2">
                            <b>{t("resolutionLabel")}:</b> {c.resolutionNote}
                          </p>
                        )}
                        <button onClick={() => deleteComplaint(c.id)} style={{ color: COLORS.muted, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                          {t("delete")}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {adminTab === "blocked" && (
            <div>
              <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-2xl p-4 mb-5">
                <p style={{ color: COLORS.charcoal }} className="text-sm font-bold mb-3">{t("blockNewUser")}</p>
                <input
                  type="email"
                  placeholder={t("blockEmailPlaceholder")}
                  value={blockEmailInput}
                  onChange={(e) => setBlockEmailInput(e.target.value)}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none mb-2"
                />
                <input
                  placeholder={t("blockReasonPlaceholder")}
                  value={blockReasonInput}
                  onChange={(e) => setBlockReasonInput(e.target.value)}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none mb-3"
                />
                <button onClick={blockUserByEmail} style={{ background: COLORS.coral, color: "white" }} className="w-full flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-bold">
                  <Ban size={14} /> {t("blockUserBtn")}
                </button>
              </div>
              <div className="space-y-2">
                {blockedUsers.length === 0 && <p style={{ color: COLORS.muted }} className="text-sm">{t("noBlockedUsers")}</p>}
                {blockedUsers.map((b) => (
                  <div key={b.id} style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl px-4 py-3 flex justify-between items-center">
                    <div>
                      <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{b.id}</p>
                      <p style={{ color: COLORS.muted }} className="text-xs">{b.reason}</p>
                    </div>
                    <button onClick={() => unblockUser(b.id)} style={{ color: COLORS.teal, borderColor: COLORS.line }} className="border rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                      {t("unblock")}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === "feedback" && (
            <div className="space-y-2">
              {appFeedback.length === 0 && <p style={{ color: COLORS.muted }} className="text-sm">{t("noFeedbackAdmin")}</p>}
              {appFeedback
                .slice()
                .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
                .map((f) => (
                  <div key={f.id} style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl px-4 py-3">
                    <div className="flex justify-between items-start mb-1">
                      <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{f.userName} {f.userEmail && <span style={{ color: COLORS.muted }} className="font-normal">· {f.userEmail}</span>}</p>
                      <button onClick={() => deleteFeedback(f.id)} style={{ color: COLORS.coral }} className="text-xs font-semibold shrink-0">
                        {t("delete")}
                      </button>
                    </div>
                    <p style={{ color: COLORS.muted }} className="text-xs">{f.message}</p>
                  </div>
                ))}
            </div>
          )}

          {adminTab === "users" && (
            <div className="space-y-2">
              {allUsers.length > 0 && (
                <p style={{ color: COLORS.night }} className="text-sm font-bold mb-1">
                  {t("usersTotal")}: {allUsers.length}
                  <span style={{ color: COLORS.muted }} className="font-semibold">
                    {" "}· {allUsers.filter((u) => allProfiles[u.id]?.phone).length} {t("usersWithPhone")}
                  </span>
                </p>
              )}
              {allUsers.length === 0 && <p style={{ color: COLORS.muted }} className="text-sm">{t("noUsersAdmin")}</p>}
              {allUsers
                .slice()
                .sort((a, b) => (b.lastLogin || 0) - (a.lastLogin || 0))
                .map((u) => (
                  <div key={u.id} style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl px-4 py-3 flex items-center gap-3">
                    <div style={{ background: COLORS.night }} className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                      {u.photoURL ? <img src={u.photoURL} alt="" className="w-full h-full object-cover" /> : <User size={16} color="white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">
                        {u.name}{" "}
                        <span title={u.notif || ""} className="text-[11px] font-bold" style={{ color: u.notif === "on" ? COLORS.teal : u.notif && u.notif !== "off" ? COLORS.coral : COLORS.muted }}>
                          {u.notif === "on" ? "🔔" : u.notif && u.notif !== "off" ? "🔕" : "○"} {t("notifLabel_" + (u.notif || "off"))}
                        </span>
                      </p>
                      <p style={{ color: COLORS.muted }} className="text-xs break-all">{u.email}</p>
                      {allProfiles[u.id]?.phone ? (
                        <a href={`tel:${allProfiles[u.id].phone}`} style={{ color: COLORS.teal }} className="text-xs font-bold inline-block mt-0.5">
                          📞 {allProfiles[u.id].phone}
                        </a>
                      ) : (
                        <p style={{ color: COLORS.coral }} className="text-xs mt-0.5">📞 {t("noPhoneYet")}</p>
                      )}
                      {(allProfiles[u.id]?.referralCode || allProfiles[u.id]?.referredBy) && (
                        <p style={{ color: COLORS.muted }} className="text-[11px] mt-0.5">
                          {allProfiles[u.id]?.referralCode && <span className="font-mono">🎁 {allProfiles[u.id].referralCode}</span>}
                          {allProfiles[u.id]?.referredBy && (
                            <span> · {t("referredByLabel")}: {referralCodes[allProfiles[u.id].referredBy]?.name || ""} <span className="font-mono">{allProfiles[u.id].referredBy}</span></span>
                          )}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p style={{ color: COLORS.muted }} className="text-[10px]">
                        {t("joinedLabel")} {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "—"}
                      </p>
                      <p style={{ color: COLORS.muted }} className="text-[10px]">
                        {t("lastLoginLabel")} {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString("en-IN") : "—"}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {adminTab === "leads" && (() => {
            const counts = LEAD_STATUSES.reduce((a, st) => ({ ...a, [st]: leads.filter((l) => l.status === st).length }), {});
            const due = leads.filter(leadNeedsFollowUp);
            const shown = leads
              .filter((l) => (leadFilter === "todo" ? leadNeedsFollowUp(l) || l.status === "new" : leadFilter === "all" ? true : l.status === leadFilter))
              .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            const statusColor = { new: COLORS.amber, called: "#7A4FB6", messaged: "#3B6FB6", converted: COLORS.teal, lost: COLORS.muted };
            return (
              <div className="space-y-3">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    { label: t("leadTotal"), value: leads.length },
                    ...LEAD_STATUSES.map((st) => ({ label: t(`leadSt_${st}`), value: counts[st] })),
                  ].map((s, i) => (
                    <div key={i} style={{ borderColor: COLORS.line }} className="bg-white border rounded-xl p-3 text-center">
                      <p style={{ color: COLORS.night }} className="text-xl font-bold">{s.value}</p>
                      <p style={{ color: COLORS.muted }} className="text-[11px]">{s.label}</p>
                    </div>
                  ))}
                </div>

                <div style={{ borderColor: COLORS.line }} className="bg-white border rounded-xl p-3 flex flex-wrap items-center gap-2">
                  <button onClick={() => leadApi("sync")} disabled={!!leadBusy} style={{ background: COLORS.night }} className="text-white text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-60">
                    {leadBusy === "sync" ? "…" : `↻ ${t("leadSyncBtn")}`}
                  </button>
                  <button onClick={() => leadApi("status")} disabled={!!leadBusy} style={{ background: "#F3EFE6", color: COLORS.night }} className="text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-60">
                    {leadBusy === "status" ? "…" : t("leadCheckBtn")}
                  </button>
                  <button onClick={() => leadApi("subscribe")} disabled={!!leadBusy} style={{ background: "#F3EFE6", color: COLORS.night }} className="text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-60">
                    {leadBusy === "subscribe" ? "…" : t("leadConnectBtn")}
                  </button>
                  <span style={{ color: COLORS.muted }} className="text-[11px]">
                    {t("leadLastSync")}: {leadMeta?.lastSyncAt ? new Date(leadMeta.lastSyncAt).toLocaleString("en-IN") : "—"}
                  </span>
                  {leadInfo && <p style={{ color: COLORS.charcoal }} className="text-xs w-full">{leadInfo}</p>}
                </div>

                <div
                  style={waSentToday >= LEAD_WA_DAILY_LIMIT ? { background: "#FBE9E7", borderColor: "#F1B9B1", color: COLORS.coral } : { background: "#E8F8EE", borderColor: "#BFE5CC", color: "#137A3E" }}
                  className="border rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  📞 {t("leadCallsToday").replace("{n}", callsToday)} · ✉️ {t("leadSmsToday").replace("{n}", smsSentToday).replace("{max}", LEAD_SMS_DAILY_LIMIT)} · 💬 {t("leadWaToday").replace("{n}", waSentToday).replace("{max}", LEAD_WA_DAILY_LIMIT)}
                  <span className="font-normal"> {t("leadWaTip")}</span>
                </div>

                {due.length > 0 && (
                  <div style={{ background: "#FDF1DE", borderColor: "#F2D3A0", color: "#5B3B05" }} className="border rounded-xl px-3 py-2 text-xs font-semibold">
                    ⏰ {t("leadDueBanner").replace("{n}", due.length)}
                  </div>
                )}

                <div className="flex gap-2 flex-wrap">
                  {["todo", "all", ...LEAD_STATUSES].map((f) => (
                    <button
                      key={f}
                      onClick={() => setLeadFilter(f)}
                      style={leadFilter === f ? { background: COLORS.night, color: "white" } : { background: "#F3EFE6", color: COLORS.muted }}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg"
                    >
                      {f === "todo" ? t("leadTodo") : f === "all" ? t("leadAll") : t(`leadSt_${f}`)}
                    </button>
                  ))}
                </div>

                {shown.length === 0 && <p style={{ color: COLORS.muted }} className="text-sm">{leads.length === 0 ? t("leadNone") : t("leadNoneHere")}</p>}

                {shown.map((l) => {
                  const joinedUid = phoneToUid[l.phone10 || leadDigits10(l.phone)];
                  return (
                    <div key={l.id} style={{ borderColor: leadNeedsFollowUp(l) ? "#F2D3A0" : COLORS.line }} className="bg-white border shadow-sm rounded-xl p-3">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">
                            {l.name || "—"}{" "}
                            <span style={{ background: l.type === "rider" ? "#E6F0FA" : l.type === "driver" ? "#FDF1DE" : "#F3EFE6", color: COLORS.night }} className="text-[10px] font-bold px-1.5 py-0.5 rounded ml-1">
                              {l.type === "rider" ? `🧍 ${t("leadRider")}` : l.type === "driver" ? `🚗 ${t("leadDriver")}` : "?"}
                            </span>
                            {joinedUid && <span style={{ color: COLORS.teal }} className="text-[10px] font-bold ml-1">✅ {t("leadJoined")}</span>}
                          </p>
                          {l.phone && (
                            <a href={`tel:${l.phone}`} style={{ color: COLORS.teal }} className="text-xs font-bold inline-block mt-0.5">📞 {l.phone}</a>
                          )}
                          <p style={{ color: COLORS.muted }} className="text-[10px] mt-0.5">
                            {l.createdAt ? new Date(l.createdAt).toLocaleString("en-IN") : ""}
                            {l.adName ? ` · ${l.adName}` : ""}
                            {l.contactCount ? ` · 💬 ${l.contactCount}× (${new Date(l.lastContactAt || 0).toLocaleDateString("en-IN")})` : ""}
                          </p>
                        </div>
                        <select
                          value={l.status || "new"}
                          onChange={(e) => updateLead(l, { status: e.target.value })}
                          style={{ color: statusColor[l.status] || COLORS.night, borderColor: COLORS.line }}
                          className="text-xs font-bold border rounded-lg px-1.5 py-1 bg-white shrink-0"
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>{t(`leadSt_${st}`)}</option>
                          ))}
                        </select>
                      </div>

                      {Object.keys(l.answers || {}).length > 0 && (
                        <div style={{ background: "#FAF6EF" }} className="rounded-lg px-2.5 py-1.5 mt-2 space-y-0.5">
                          {Object.entries(l.answers).map(([q, a]) => (
                            <p key={q} className="text-[11px]">
                              <span style={{ color: COLORS.muted }}>{q}: </span>
                              <span style={{ color: COLORS.charcoal }} className="font-semibold">{a}</span>
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 mt-2">
                        {l.phone && (
                          <a href={`tel:${l.phone}`} onClick={() => markLeadCalled(l)} style={{ background: COLORS.night }} className="text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg">
                            📞 {t("leadCallFirst")}
                          </a>
                        )}
                        <button onClick={() => openLeadSms(l)} style={{ background: "#3B6FB6" }} className="text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg">
                          ✉️ {t("leadSmsBtn")}
                        </button>
                        <button onClick={() => openLeadWhatsApp(l, "first")} style={{ background: "#25D366" }} className="text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg">
                          💬 {t("leadWaFirst")}
                        </button>
                        <button onClick={() => openLeadWhatsApp(l, "reminder")} style={{ background: "#E8F8EE", color: "#137A3E" }} className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg">
                          🔁 {t("leadWaReminder")}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span style={{ color: COLORS.muted }} className="text-[10px] font-semibold mr-1">{t("leadCallResult")}</span>
                        {LEAD_CALL_OUTCOMES.map((o) => (
                          <button
                            key={o}
                            onClick={() => setLeadCallOutcome(l, o)}
                            style={l.callOutcome === o ? { background: COLORS.night, color: "white", borderColor: COLORS.night } : { background: "white", color: COLORS.charcoal, borderColor: COLORS.line }}
                            className="text-[10px] font-semibold border px-2 py-1 rounded-full"
                          >
                            {t(`leadOut_${o}`)}
                          </button>
                        ))}
                        {l.callCount ? (
                          <span style={{ color: COLORS.muted }} className="text-[10px] ml-1">
                            📞 {l.callCount}× · {new Date(l.lastCallAt || 0).toLocaleDateString("en-IN")}
                          </span>
                        ) : null}
                      </div>

                      <textarea
                        key={`${l.id}-${l.note || ""}`}
                        defaultValue={l.note || ""}
                        onBlur={(e) => {
                          const v = e.target.value.slice(0, 500);
                          if (v !== (l.note || "")) updateLead(l, { note: v });
                        }}
                        placeholder={t("leadNotePh")}
                        rows={1}
                        style={{ borderColor: COLORS.line }}
                        className="w-full text-xs border rounded-lg px-2 py-1.5 mt-2"
                      />
                    </div>
                  );
                })}
                <p style={{ color: COLORS.muted }} className="text-[10px]">{t("leadPrivacyNote")}</p>
              </div>
            );
          })()}

          {adminTab === "settings" && settingsDraft && (
            <div className="space-y-5 max-w-lg">
              <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-2xl p-5">
                <p style={{ color: COLORS.night }} className="text-sm font-bold mb-3">{t("announcementSection")}</p>
                <label className="flex items-center gap-2 mb-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.announcementActive}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementActive: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span style={{ color: COLORS.charcoal }} className="text-sm">{t("announcementActiveLabel")}</span>
                </label>
                <textarea
                  value={settingsDraft.announcementText}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })}
                  placeholder={t("announcementPlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none resize-none"
                  rows={2}
                />
              </div>

              <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-2xl p-5">
                <p style={{ color: COLORS.night }} className="text-sm font-bold mb-2">{t("adsenseSection")}</p>
                <p style={{ color: COLORS.muted }} className="text-xs mb-3">{t("adsenseHint")}</p>
                <input
                  type="text"
                  value={settingsDraft.adsenseClientId}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, adsenseClientId: e.target.value.trim() })}
                  placeholder={t("adsenseClientPlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none mb-2"
                />
                <input
                  type="text"
                  value={settingsDraft.adsenseSlotId}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, adsenseSlotId: e.target.value.trim() })}
                  placeholder={t("adsenseSlotPlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none"
                />
              </div>

              <div style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-2xl p-5">
                <p style={{ color: COLORS.night }} className="text-sm font-bold mb-2 flex items-center gap-1.5"><Gift size={15} /> {t("refProgramSection")}</p>
                <p style={{ color: COLORS.muted }} className="text-xs mb-3">{t("refPrizeHint")}</p>
                <input
                  type="text"
                  value={settingsDraft.referralPrizeText}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, referralPrizeText: e.target.value })}
                  placeholder={t("refPrizePlaceholder")}
                  style={{ borderColor: COLORS.line }}
                  className="w-full border rounded-lg px-3 py-2 text-sm outline-none mb-4"
                />
                <p style={{ color: COLORS.night }} className="text-xs font-bold mb-2 flex items-center gap-1.5"><Trophy size={13} color={COLORS.amber} /> {t("refAdminBoard")}</p>
                {(() => {
                  const total = buildBoard(0);
                  const month = buildBoard(monthStart);
                  if (total.length === 0) return <p style={{ color: COLORS.muted }} className="text-xs">{t("refLeaderEmpty")}</p>;
                  return (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr style={{ color: COLORS.muted }}>
                            <th className="text-left font-semibold py-1">#</th>
                            <th className="text-left font-semibold py-1">Name</th>
                            <th className="text-left font-semibold py-1">Code</th>
                            <th className="text-right font-semibold py-1">{t("refThisMonth")}</th>
                            <th className="text-right font-semibold py-1">{t("refTotal")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {total.map((row, i) => {
                            const u = allUsers.find((x) => x.id === row.uid);
                            return (
                              <tr key={row.code} style={{ borderColor: COLORS.line }} className="border-t">
                                <td className="py-1.5" style={{ color: COLORS.muted }}>{i + 1}</td>
                                <td className="py-1.5" style={{ color: COLORS.charcoal }}>
                                  {u?.name || row.name}
                                  {u?.email && <span style={{ color: COLORS.muted }} className="block text-[10px]">{u.email}</span>}
                                </td>
                                <td className="py-1.5 font-mono" style={{ color: COLORS.night }}>{row.code}</td>
                                <td className="py-1.5 text-right font-bold" style={{ color: COLORS.night }}>{month.find((m) => m.code === row.code)?.count || 0}</td>
                                <td className="py-1.5 text-right" style={{ color: COLORS.charcoal }}>{row.count}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center gap-3">
                <button onClick={saveSettings} style={{ background: COLORS.night, color: "white" }} className="rounded-lg px-5 py-2.5 text-sm font-bold shadow-md">
                  {t("saveSettingsBtn")}
                </button>
                {settingsSaved && <span style={{ color: COLORS.teal }} className="text-sm font-semibold">{t("settingsSavedMsg")}</span>}
              </div>
            </div>
          )}
        </div>
      )}

      {activeChat && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setActiveChat(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl flex flex-col">
            <div style={{ background: COLORS.night }} className="flex items-center justify-between px-4 py-3 rounded-t-2xl">
              <p className="text-white text-sm font-bold">{activeChat.otherName}</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setActiveReport({ requestId: activeChat.requestId, aboutName: activeChat.otherName })} className="text-white" title="Report / Complaint">
                  <Flag size={16} />
                </button>
                <button onClick={() => setActiveChat(null)} className="text-white">
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2 p-4 overflow-y-auto" style={{ maxHeight: 320, minHeight: 160 }}>
              {messages.filter((m) => m.requestId === activeChat.requestId).length === 0 && (
                <p style={{ color: COLORS.muted }} className="text-xs text-center py-6">{t("noMessagesYet")}</p>
              )}
              {messages
                .filter((m) => m.requestId === activeChat.requestId)
                .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
                .map((m) => (
                  <div key={m.id} className={`flex ${m.senderName === name ? "justify-end" : "justify-start"}`}>
                    <div
                      style={m.senderName === name ? { background: COLORS.amber, color: COLORS.night } : { background: "white", color: COLORS.charcoal, borderColor: COLORS.line }}
                      className="max-w-[75%] px-3 py-2 rounded-2xl text-sm border"
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
            </div>
            {(() => {
              const chatReq = requests.find((r) => r.id === activeChat.requestId);
              const chatVeh = chatReq && vehicles.find((v) => v.id === chatReq.vehicleId);
              const chatPost = riderPosts.find((p) => p.id === activeChat.requestId);
              const iAmDriver =
                (chatReq && chatReq.status === "accepted" && chatVeh && chatVeh.owner === name) ||
                (chatPost && chatPost.status === "matched" && chatPost.ownerId && chatPost.ownerId === user?.uid);
              if (!iAmDriver) return null;
              return (
                <div style={{ borderColor: COLORS.line }} className="px-3 pt-2 border-t">
                  <p style={{ color: COLORS.muted }} className="text-[11px] font-semibold mb-1.5">{t("quickUpdateLabel")}</p>
                  <div className="flex gap-1.5 overflow-x-auto pb-2">
                    {["qOnWay", "qLate15", "qLate30", "qRouteChanged", "qReached"].map((k) => (
                      <button
                        key={k}
                        onClick={() => sendMessage(t(k))}
                        style={{ borderColor: COLORS.line, color: COLORS.night }}
                        className="shrink-0 bg-white border rounded-full px-3 py-1 text-xs whitespace-nowrap"
                      >
                        {t(k)}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
            <div style={{ borderColor: COLORS.line }} className="flex items-center gap-2 p-3 border-t">
              <input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder={t("typeMessage")}
                style={{ borderColor: COLORS.line }}
                className="flex-1 border rounded-full px-4 py-2 text-sm outline-none"
              />
              <button onClick={() => sendMessage()} style={{ background: COLORS.amber, color: COLORS.night }} className="w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeReview && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setActiveReview(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5">
            <p style={{ color: COLORS.night }} className="text-sm font-bold mb-1">{t("rateSomeone")} {activeReview.revieweeName}</p>
            <p style={{ color: COLORS.muted }} className="text-xs mb-4">{t("feedbackHelps")}</p>
            <div className="flex justify-center mb-4">
              <StarRating value={reviewRating} onChange={setReviewRating} size={28} />
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder={t("writeSomething")}
              style={{ borderColor: COLORS.line }}
              className="w-full border rounded-lg px-3 py-2 text-sm outline-none mb-4 resize-none"
              rows={3}
            />
            <div className="flex gap-2">
              <button onClick={() => setActiveReview(null)} style={{ borderColor: COLORS.line, color: COLORS.muted }} className="flex-1 border rounded-lg py-2.5 text-sm font-bold">
                {t("cancel")}
              </button>
              <button onClick={submitReview} style={{ background: COLORS.amber, color: COLORS.night }} className="flex-1 rounded-lg py-2.5 text-sm font-bold">
                {t("submitRating")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPhoneModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setShowPhoneModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5">
            <p style={{ color: COLORS.night }} className="text-sm font-bold mb-1">{t("addYourPhone")}</p>
            <p style={{ color: COLORS.muted }} className="text-xs mb-4">{t("phoneVisibilityNote")}</p>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder={t("phonePlaceholder")}
              style={{ borderColor: COLORS.line }}
              className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none mb-4"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowPhoneModal(false)} style={{ borderColor: COLORS.line, color: COLORS.muted }} className="flex-1 border rounded-lg py-2.5 text-sm font-bold">
                {t("cancel")}
              </button>
              <button onClick={savePhone} style={{ background: COLORS.amber, color: COLORS.night }} className="flex-1 rounded-lg py-2.5 text-sm font-bold">
                {t("save")}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeReport && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setActiveReport(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5">
            <p style={{ color: COLORS.night }} className="text-sm font-bold mb-1">{t("reportComplaintAbout")}: {activeReport.aboutName}</p>
            <p style={{ color: COLORS.muted }} className="text-xs mb-4">{t("reportHelpText")}</p>
            <textarea
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder={t("writeYourComplaint")}
              style={{ borderColor: COLORS.line }}
              className="w-full border rounded-lg px-3 py-2 text-sm outline-none mb-4 resize-none"
              rows={4}
            />
            <div className="flex gap-2">
              <button onClick={() => setActiveReport(null)} style={{ borderColor: COLORS.line, color: COLORS.muted }} className="flex-1 border rounded-lg py-2.5 text-sm font-bold">
                {t("cancel")}
              </button>
              <button onClick={submitReport} style={{ background: COLORS.coral, color: "white" }} className="flex-1 rounded-lg py-2.5 text-sm font-bold">
                {t("submitComplaint")}
              </button>
            </div>
          </div>
        </div>
      )}

      {offerFor && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setOfferFor(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p style={{ color: COLORS.night }} className="text-base font-bold">{t("offerTitle")}</p>
              <button onClick={() => setOfferFor(null)} style={{ color: COLORS.muted }} aria-label="close"><X size={20} /></button>
            </div>
            <div style={{ borderColor: COLORS.line }} className="bg-white border rounded-xl px-3 py-2.5 mb-4">
              <p style={{ color: COLORS.night }} className="text-sm font-bold">{offerFor.from} <ArrowRight size={12} className="inline" /> {offerFor.to}</p>
              <p style={{ color: COLORS.muted }} className="text-xs mt-0.5">
                {offerFor.riderName} · {formatRideTime(offerFor.timestamp, offerFor.time)} · {offerFor.seatsNeeded || 1} {(offerFor.seatsNeeded || 1) > 1 ? t("seatMany") : t("seatOne")}
                {offerFor.budget ? ` · ${t("riderBudget")} ₹${offerFor.budget}${t("perSeatShort")}` : ""}
              </p>
            </div>
            <label style={{ color: offerError ? "#B23A2E" : COLORS.charcoal }} className="block text-xs font-semibold mb-1">
              {t("offerPriceLabel")} <span style={{ color: COLORS.coral }}>*</span>
            </label>
            <div className="relative" style={{ boxShadow: offerError ? `0 0 0 1.5px ${COLORS.coral}` : "none", borderRadius: 10 }}>
              <input autoFocus type="number" inputMode="numeric" min="1" placeholder="₹" value={offerPriceInput} onChange={(e) => { setOfferPriceInput(e.target.value); setOfferError(""); }} style={{ borderColor: COLORS.line }} className="w-full border rounded-lg px-3 py-2.5 pr-16 text-base outline-none bg-white" />
              <span style={{ color: COLORS.muted }} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none">{t("perSeatSuffix")}</span>
            </div>
            {offerError && <p style={{ color: "#B23A2E" }} className="text-[11px] mt-1 font-medium">{offerError}</p>}
            <p style={{ color: COLORS.muted }} className="text-[11px] mt-2 mb-4">{t("offerPriceHint")}</p>
            <button onClick={() => requireAuth(confirmOffer)} disabled={syncing} style={{ background: COLORS.amber, color: COLORS.night }} className="w-full rounded-xl py-3 text-sm font-bold shadow-md disabled:opacity-50">
              {t("sendOffer")}
            </button>
          </div>
        </div>
      )}

      {showFilterModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setShowFilterModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand, maxHeight: "85vh" }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl flex flex-col">
            <div style={{ borderColor: COLORS.line }} className="flex items-center justify-between px-5 py-4 border-b">
              <button onClick={() => setShowFilterModal(false)} style={{ color: COLORS.muted }}>
                <X size={20} />
              </button>
              <p style={{ color: COLORS.night }} className="text-base font-bold">{t("filter")}</p>
              <button
                onClick={() => {
                  setFilterTags({ womenOnly: false, nonSmoker: false, ac: false, luggage: false });
                  setTimeOfDayFilter(null);
                  setSortBy("time");
                }}
                style={{ color: COLORS.teal }}
                className="text-xs font-bold"
              >
                {t("clearAll")}
              </button>
            </div>

            <div className="overflow-y-auto px-5 py-4" style={{ flex: 1 }}>
              <p style={{ color: COLORS.night }} className="text-sm font-bold mb-3">{t("sortByHeading")}</p>
              <div className="space-y-2 mb-5">
                {[
                  { key: "time", label: t("earliestDeparture"), icon: Clock },
                  { key: "price", label: t("lowestPrice"), icon: MapPin },
                  { key: "rating", label: t("sortRating"), icon: Star },
                ].map((s) => {
                  const SIcon = s.icon;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setSortBy(s.key)}
                      className="w-full flex items-center justify-between py-1.5"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          style={{ borderColor: sortBy === s.key ? COLORS.night : COLORS.line, background: sortBy === s.key ? COLORS.night : "transparent" }}
                          className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                        >
                          {sortBy === s.key && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        <span style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{s.label}</span>
                      </div>
                      <SIcon size={16} color={COLORS.muted} />
                    </button>
                  );
                })}
              </div>

              <div style={{ borderColor: COLORS.line }} className="border-t pt-4 mb-5">
                <p style={{ color: COLORS.night }} className="text-sm font-bold mb-3">{t("departureTime")}</p>
                <div className="space-y-2">
                  {[
                    { key: "morning", label: t("morning") },
                    { key: "afternoon", label: t("afternoon") },
                    { key: "evening", label: t("evening") },
                    { key: "night", label: t("night") },
                  ].map((tod) => {
                    const count = filteredVehicles.filter((v) => getTimeOfDay(v.timestamp) === tod.key).length;
                    const active = timeOfDayFilter === tod.key;
                    return (
                      <button
                        key={tod.key}
                        onClick={() => setTimeOfDayFilter(active ? null : tod.key)}
                        className="w-full flex items-center justify-between py-1.5"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            style={{ borderColor: active ? COLORS.night : COLORS.line, background: active ? COLORS.night : "transparent" }}
                            className="w-4 h-4 rounded shrink-0 border-2 flex items-center justify-center"
                          >
                            {active && <Check size={11} color="white" />}
                          </span>
                          <span style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{tod.label}</span>
                        </div>
                        <span style={{ color: COLORS.muted }} className="text-xs">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ borderColor: COLORS.line }} className="border-t pt-4">
                <p style={{ color: COLORS.night }} className="text-sm font-bold mb-3">{t("amenities")}</p>
                <div className="space-y-2">
                  {[
                    { key: "womenOnly", label: t("womenOnly") },
                    { key: "nonSmoker", label: t("nonSmoker") },
                    { key: "ac", label: t("ac") },
                    { key: "luggage", label: t("luggage") },
                  ].map((tagItem) => {
                    const count = vehicles.filter((v) => v.mode === mode && v.type === search.type && v.tags && v.tags[tagItem.key]).length;
                    const active = filterTags[tagItem.key];
                    return (
                      <button
                        key={tagItem.key}
                        onClick={() => setFilterTags({ ...filterTags, [tagItem.key]: !filterTags[tagItem.key] })}
                        className="w-full flex items-center justify-between py-1.5"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            style={{ borderColor: active ? COLORS.night : COLORS.line, background: active ? COLORS.night : "transparent" }}
                            className="w-4 h-4 rounded shrink-0 border-2 flex items-center justify-center"
                          >
                            {active && <Check size={11} color="white" />}
                          </span>
                          <span style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{tagItem.label}</span>
                        </div>
                        <span style={{ color: COLORS.muted }} className="text-xs">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div style={{ borderColor: COLORS.line }} className="p-4 border-t">
              <button onClick={() => setShowFilterModal(false)} style={{ background: COLORS.night, color: "white" }} className="w-full rounded-xl py-3 text-sm font-bold shadow-md">
                {t("showResults")} ({filteredVehicles.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingReviewsFor && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(27,42,74,0.4)" }} onClick={() => setViewingReviewsFor(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.sand }} className="w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl flex flex-col">
            <div style={{ background: COLORS.night }} className="flex items-center justify-between px-4 py-3 rounded-t-2xl">
              <p className="text-white text-sm font-bold">
                {viewingReviewsFor}'s {t("reviewsFor")} {getAvgRating(viewingReviewsFor) && `· ⭐ ${getAvgRating(viewingReviewsFor).avg} (${getAvgRating(viewingReviewsFor).count})`}
              </p>
              <button onClick={() => setViewingReviewsFor(null)} className="text-white">
                <X size={18} />
              </button>
            </div>
            <div className="flex flex-col gap-3 p-4 overflow-y-auto" style={{ maxHeight: 400, minHeight: 120 }}>
              {reviews.filter((r) => r.revieweeName === viewingReviewsFor).length === 0 && (
                <p style={{ color: COLORS.muted }} className="text-xs text-center py-6">{t("noReviewsYet")}</p>
              )}
              {reviews
                .filter((r) => r.revieweeName === viewingReviewsFor)
                .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
                .map((r) => (
                  <div key={r.id} style={{ borderColor: COLORS.line }} className="bg-white border shadow-sm rounded-xl p-3">
                    <div className="flex justify-between items-center mb-1">
                      <p style={{ color: COLORS.charcoal }} className="text-sm font-semibold">{r.raterName}</p>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} size={12} fill={n <= r.rating ? COLORS.amber : "none"} color={n <= r.rating ? COLORS.amber : COLORS.line} />
                        ))}
                      </div>
                    </div>
                    {r.comment && <p style={{ color: COLORS.muted }} className="text-xs">{r.comment}</p>}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {renderGlobalModals()}
    </div>
  );
}

export default function Margshri() {
  return (
    <ErrorBoundary>
      <MargshriApp />
    </ErrorBoundary>
  );
}
