/// <reference path="../../Scripts/jasmine/jasmine.js"/>
/// <reference path="../../Scripts/Common/LssCommon.js" />

describe("First Test", function () {
    it("success", function () {
        expect(TestLssScript()).toContain("Test");
    });
});

describe("Second Test", function () {
    it("Success", function () {
        expect(TestLssScript()).toContain("Script");
    });
});