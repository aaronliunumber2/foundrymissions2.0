// Creates the "Add a mission" Google Form and a sheet for its answers.
// Paste this into a new project at https://script.google.com and run createMissionForm once.
// The links are shown in the execution log.
function createMissionForm() {
  const form = FormApp.create('Add a mission to the STO Foundry Archive', true);
  form.setDescription(
    'For missions that were published in the Star Trek Online Foundry. Please only send missions you wrote.\n\n' +
    'Your answers, apart from your Discord username and any notes, will be shown on https://stofoundry.zorbane.com. ' +
    'You can ask for changes or removal at any time.');
  form.setConfirmationMessage('Thank you! I may message you on Discord before adding it. - Zorbane');

  const text = (title, help, required) => form.addTextItem().setTitle(title).setHelpText(help).setRequired(required);
  const paragraph = (title, help, required) => form.addParagraphTextItem().setTitle(title).setHelpText(help).setRequired(required);

  text('Discord username', 'So I can reach you with questions. Not shown on the site.', true);
  text('Author name', 'As it should appear on the site. If you already have missions there, use the same name.', true);
  form.addMultipleChoiceItem().setTitle('Did you write this mission?').setChoiceValues(['Yes', 'I was a co-author']).setRequired(true);
  text('Mission title', '', true);
  form.addMultipleChoiceItem().setTitle('Faction').setChoiceValues(['Federation', 'Klingon']).setRequired(true);
  paragraph('Description', 'What players would have read before starting the mission. Your own summary is fine too.', true);
  form.addListItem().setTitle('Length').setHelpText('Your best guess is fine.')
    .setChoiceValues(['Under 15 min', '15–30 min', '30 min – 1 hr', '1–2 hrs', 'Over 2 hrs']).setRequired(true);
  text('Minimum level', 'Leave blank if it was open to any level.', false);
  text('Foundry mission ID', 'Looks like ST-HN57YTB7C. Leave blank if you no longer have it.', false);
  text('Series', 'If it is part of a series, the series name and part number.', false);
  form.addCheckboxItem().setTitle('Tags').setHelpText('Choose any that fit.').setChoiceValues([
    'Story', 'Combat', 'No Combat', 'Space', 'Ground', 'Small Craft', 'Diplomacy', 'Exploration', 'Puzzles', 'Time Travel',
    'Custom Aliens', 'Federation', 'Mirror Federation', 'Klingons', 'Romulans', 'Remans', 'Cardassians', 'True Way', 'Borg',
    'Undine', 'Tholians', 'Iconians', 'Voth', 'Gorn', 'Orions', 'Nausicaans', "Na'Kuhl", 'Q',
  ]);
  paragraph('YouTube links', 'One per line.', false);
  paragraph('Link to images', 'A shared folder or zip, such as Google Drive or Dropbox. Original files look best. You can also send them to me on Discord.', false);
  text('Image credit', 'Who took the screenshots or made the artwork, if it was not you.', false);
  paragraph('Anything else?', 'Not shown on the site.', false);

  const sheet = SpreadsheetApp.create('STO Foundry Archive: mission submissions');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Send this link to authors: ' + form.getPublishedUrl());
  Logger.log('Edit the form: ' + form.getEditUrl());
  Logger.log('Answers: ' + sheet.getUrl());
}
