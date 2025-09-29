lssMvcApp.controllerProvider.register("HelpMaintPermissionCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    commonLssService.setTitle("Help Maintenance Permissions");
    var Empid = localStorageService.get("userProfileData").EmployeeId;
    
    var documentid = commonLssService.getLetterFormatState().DocumnentID;
    var _envid = commonLssService.getLetterFormatState()._envid;
    $scope.HelpMaintPermissionLabel = commonLssService.getCurrentLabels();

    $scope.buttondest = ">>";
    $scope.buttonsrc = "<<";
    $scope.GetListBoxData = function () {
        $scope.MainDataArray = [];
        $.ajax({
            url: getHelpMaintUserGroupOptionsAPI,
            dataType: "json",
            data: {
                envId: _envid,
                docId: documentid
            },
            async: false,
            cache: false,
            success: function (result) {
                var i = 0;
                angular.forEach(result, function (value, key) {
                    $scope.MainDataArray.push({
                        UserGroupId: value.UserGroupId,
                        CompanyTypeCode: value.CompanyTypeCode,
                        UserGroupCd: value.UserGroupCd,
                        Type: value.Type,
                        index: i
                    })
                    i = i + 1;
                });
            },
            error: function (result) {

            }
        });
    }

    $scope.GetListBoxData();

    $scope.movedata = function () {
        var select = document.getElementById('sourceid');
        var result = [];
        var options = select && select.options;
        var opt;
        for (var i = 0, iLen = options.length; i < iLen; i++) {
            opt = options[i];

            if (opt.selected) {
                result.push(opt.value || opt.text);
            }
        }

        result = result.toString();
        $http({
            method: 'GET',
            cache: false,
            url: insertHelpMaintOptionsAPI,
            params: {
                Envid: _envid, AllData: result, DocId: documentid, empId: Empid
            }

        }).success(function (data) {

            $scope.GetListBoxData();

        }).error(function (data) {

        });
    }

    $scope.moveDataSource = function () {
        var select = document.getElementById('destid');
        var result = [];
        var options = select && select.options;
        var opt;
        for (var i = 0, iLen = options.length; i < iLen; i++) {
            opt = options[i];

            if (opt.selected) {
                result.push(opt.value || opt.text);
            }
        }
        result = result.toString();
        $http({
            method: 'GET',
            cache: false,
            url: deleteGroupHelpOptionsAPI,
            params: {
                Envid: _envid, AllData: result, DocId: documentid
            }

        }).success(function (data) {

            $scope.GetListBoxData();

        }).error(function (data) {

        });
    }

    $scope.close = function () {
        commonLssService.LetterPanelId = 'HelpMaintenance';
        commonLssService.SysName = "Help Maintenance";
        commonLssService.setLetterFormatState({});
    }
}]);