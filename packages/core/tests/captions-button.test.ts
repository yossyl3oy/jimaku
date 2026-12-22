import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captionsUnavailable, type CaptionsButtonLook } from '../src/captions-button.ts';

const look = (fields: Partial<CaptionsButtonLook>): CaptionsButtonLook => ({
  iconOpacity: null,
  ariaDisabled: null,
  adShowing: false,
  ...fields,
});

test('captionsUnavailable: a watch page dims the CC icon for a video without captions', () => {
  assert.equal(captionsUnavailable(look({ iconOpacity: '0.3' })), true);
  assert.equal(captionsUnavailable(look({ iconOpacity: '1' })), false);
});

test('captionsUnavailable: Shorts disable the CC button for one', () => {
  assert.equal(captionsUnavailable(look({ ariaDisabled: 'true' })), true);
  assert.equal(captionsUnavailable(look({ ariaDisabled: 'false' })), false);
});

test('captionsUnavailable: captions are taken to be there while nothing says otherwise', () => {
  assert.equal(captionsUnavailable(look({})), false);
});

test("captionsUnavailable: an ad's captions say nothing about the video's", () => {
  assert.equal(captionsUnavailable(look({ iconOpacity: '0.3', adShowing: true })), false);
  assert.equal(captionsUnavailable(look({ ariaDisabled: 'true', adShowing: true })), false);
});
