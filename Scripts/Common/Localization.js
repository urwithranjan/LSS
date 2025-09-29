/* 
* Project: Legal Solutions Suite
* Description: 
* 
* Copyright ©2016 Computer Sciences Corporation. All rights reserved.
*/

var localization = function () {
    var resourceKeys = null;
    _loadResourceKeys = function () {
        try {
            if (resourceKeys != null) {
                return;
            }
            var ctrl = $('#hidLocalization');

            if (ctrl.length != 1) {
                return;
            }

            var jsonLocalization = ctrl[0].value;

            if (jsonLocalization != "") {
                resourceKeys = jQuery.parseJSON(jsonLocalization);
            }
        } catch (e) {
            alert("Localization failed to load.");
        }
    }

    _getResourceKey = function (resourceKey) {
        
        _loadResourceKeys();

        var returnValue = resourceKeys[resourceKey];

        if (returnValue == null)
            returnValue = resourceKey;

        return returnValue;
    };

    return {
        getResourceKey: _getResourceKey
    }

}();