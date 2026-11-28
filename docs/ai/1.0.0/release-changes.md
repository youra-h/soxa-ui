# Upgrade to Soxa UI 1.0.0

Update the component packages from 0.6.0 to 1.0.0 together. Use Theme Base and
Oren 0.6.1 with Material or Lucide icons 0.3.4. Burg 0.1.0 is available as a
separate theme with light and dark schemes.

Sidebar supports icon and off-canvas collapse. Tree handles nested items,
selection and lazy children. Guide coordinates anchored or centered tours.
Stepper tracks the active step independently of completion and errors.
Splitter resizes adjacent panels with a pointer or keyboard. FileUpload keeps
selected files in a native form input. Each component has generated API records
for all six adapters.

When testing an upgrade, exercise Menu after hydration with Enter and Escape.
In Solid FileUpload, check that changing locale keeps focus on the remove
button. In Oren Dark, check that expanded Sidebar group labels remain readable.
