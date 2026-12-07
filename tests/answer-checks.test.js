import test from 'node:test';import assert from 'node:assert/strict';import {arithmeticConflict} from '../dist/answer-checks.js';
test('numeric explanations reject wrong division and subtraction missed by a model reviewer',()=>{assert.equal(arithmeticConflict('One part equals 24 ÷ 5 = 4.'),true);assert.equal(arithmeticConflict('32 − 8 = 20 chickens.'),true);});
test('valid fractions, precedence and decimals are retained',()=>{for(const text of ['15 ÷ 8 = 1.875 kg','4/12 = 1/3','3 + 5 * 2 = 13','30 - 25 = 5 students'])assert.equal(arithmeticConflict(text),false,text);});
