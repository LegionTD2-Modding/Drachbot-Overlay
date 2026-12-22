// Draws Drachbot's box in place of the game's own Scouting box. The game's loading stickers and
// profiles look the ScoutingOverlay view up by name each time they are drawn, so replacing that
// name puts the box in both, with the game's own place, style and scaling.
// main.py says what each box shows. The game's page reads ES5 only.
var React = api.React;
var Native = window.ScoutingOverlay;

// A profile's column is narrow, so its icons wrap. An em follows the game's interface scale.
var Wrapped = { whiteSpace: 'normal', maxWidth: '21em' };

var drawn = {};           // place -> main.py's box: state ('loading', 'ready', 'missing' or 'failed'), title, playstyles, wave1
var boxes = [];           // the boxes on screen

function redraw() {
  boxes.slice().forEach(function (box) { box.forceUpdate(); });
}

// Where a box is, as main.py names it: the player's id on a profile, their slot on a loading screen.
function placeOf(box) {
  return box.props.profile ? box.props.playFabId : box.props.player;
}

api.on('box', function (box) {
  drawn[box.place] = box;
  redraw();
});

api.on('clear', function (place) {
  delete drawn[place];
  redraw();
});

// The playstyle's name in the player's language: the game numbers them, Drachbot spells them.
function playstyle(key) {
  var names = window.scoutingVariantNames || [];
  for (var i = 1; i < names.length; i++) {
    if (names[i].replace(/\W/g, '') === key) { return locName('mastermind_variant_' + i, names[i]); }
  }
  return key;
}

function firstWave(key) {
  if (key === 'Snail') { return locName('snail_unit', 'Snail'); }
  if (key === 'UpgradeKingAttack') { return locName('king_upgrades_tooltip', 'King Upgrades'); }
  if (key === 'Mythium32') { return loc('save', 'Save'); }
  return key;
}

// pairs: [icon, count].
function icons(pairs, folder, nameOf) {
  return pairs.map(function (pair) {
    return React.createElement('span', { key: pair[0], className: 'scouting-overlay-count simple-tooltip' },
      React.createElement('img', { src: 'hud/img/icons/' + folder + pair[0] + '.png' }),
      pair[1],
      React.createElement('span', { className: 'tooltiptext auto tight' }, nameOf(pair[0])));
  });
}

function row(label, content, style) {
  return React.createElement('div', { className: 'scouting-overlay-row', style: style },
    React.createElement('span', { className: 'scouting-overlay-label' }, label), content);
}

function title(text) {
  return React.createElement('div', { className: 'scouting-overlay-title' }, text);
}

var DrachbotOverlay = React.createClass({
  displayName: 'DrachbotOverlay',
  componentDidMount: function () { boxes.push(this); },
  componentWillUnmount: function () {
    boxes = boxes.filter(function (box) { return box !== this; }, this);
    // The slot belongs to another player in the next game.
    if (!this.props.profile) { delete drawn[placeOf(this)]; }
  },
  render: function () {
    var answer = drawn[placeOf(this)];
    if (!answer) { return React.createElement(Native, this.props); }
    var profile = this.props.profile;
    var look = 'scouting-overlay' + (this.props.flipped ? ' flipped' : '') + (profile ? ' profile' : '');
    if (answer.state === 'loading') {
      return profile ? React.createElement('div', { className: look + ' loading' },
        React.createElement('img', { src: 'hud/img/ui/loading-small.gif' })) : null;
    }
    if (answer.state !== 'ready') {
      // The game's own box stands in when the player has it enabled.
      if (typeof isScoutingOverlayEnabled === 'function' && isScoutingOverlayEnabled()) { return React.createElement(Native, this.props); }
      return React.createElement('div', { className: look },
        title(answer.state === 'missing' ? 'Drachbot: no games found' : 'Drachbot: no answer'));
    }
    var wrap = profile ? Wrapped : null;
    return React.createElement('div', { className: look },
      title(answer.title),
      row(loc('scouting_masterminds', 'MMs'), icons(answer.playstyles, 'Items/', playstyle), wrap),
      row(loc('scouting_wave_1', 'Wave 1'), icons(answer.wave1, '', firstWave), wrap));
  },
});

if (typeof Native === 'function') {
  window.ScoutingOverlay = DrachbotOverlay;
  api.onUnload(function () {
    drawn = {};
    if (window.ScoutingOverlay === DrachbotOverlay) { window.ScoutingOverlay = Native; }
    redraw();
  });
} else {
  api.send('unsupported');
}
