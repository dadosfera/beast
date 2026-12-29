/**
 * @license
 * Copyright Akveo. All Rights Reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js/testing';
import { NgModule, provideZoneChangeDetection } from '@angular/core';
import { getTestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';

// Keep Zone.js enabled across resetTestingModule calls in the legacy suites.
@NgModule({ providers: [provideZoneChangeDetection()] })
class ZoneTestingModule {}

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment([BrowserDynamicTestingModule, ZoneTestingModule], platformBrowserDynamicTesting(), {
  teardown: { destroyAfterEach: true },
});
