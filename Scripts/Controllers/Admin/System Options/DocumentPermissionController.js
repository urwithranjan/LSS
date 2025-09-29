(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('DocPermissionCtrl', DocPermissionCtrl);
    DocPermissionCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state', 'lssAPIFactory', '$http', '$filter'];
    function DocPermissionCtrl($scope, commonLssService, $stateParams, $state, lssAPIFactory, $http,$filter) {
        updateTokens();

        commonLssService.setTitle("Document Permission");
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        var documentid = commonLssService.getLetterFormatState().LetterTypeLobId;
        var _envid = commonLssService.getLetterFormatState()._envid;
        //$scope.DocPermissionLabel = GetScreenLocalizationLabels("admDocPermission");
        $scope.DocPermissionLabel = commonLssService.getCurrentLabels();
        $scope.buttondest = ">>";

        $scope.buttonsrc = "<<";
      
        $scope.GetListBoxData = function () {
            $scope.MainDocpermission = [];
            lssAPIFactory.lssAPIConnect('GET', getDocUserGroupOptionsAPI, { envId: _envid, docid: documentid }).
                   success(function (data) {
                       var i = 0;
                       angular.forEach(data, function (value, key) {
                           $scope.MainDocpermission.push({
                               UserGroupId: value.UserGroupId,
                               CompanyTypeCode: value.CompanyTypeCode,
                               UserGroupCd: value.UserGroupCd,
                               Type: value.Type,
                               index: i
                           })
                           i = i + 1;
                       });


                   })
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
                url: insertGroupDocOptionsAPI,
                params: {
                    Envid: _envid, AllData: result, DocId: documentid, empId: Empid
                }

            }).success(function (data) {

                $scope.GetListBoxData();

            }).error(function (data) {

            });
            //lssAPIFactory.lssAPIConnect('GET', insertGroupDocOptionsAPI, { Envid: _envid, AllData: result, DocId: documentid, empId: Empid })
          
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
                url: deleteGroupDocOptionsAPI,
                params: {
                    Envid: _envid, AllData: result, DocId: documentid
                }

            }).success(function (data) {

                $scope.GetListBoxData();

            }).error(function (data) {

            });
           // lssAPIFactory.lssAPIConnect('GET', deleteGroupDocOptionsAPI, { Envid: _envid, AllData: result, DocId: documentid })
          
        }

        $scope.close = function () {
            commonLssService.LetterPanelId = 'DocumentationProcessingOptions';
            commonLssService.SysName = "Documentation Processing Options";
            commonLssService.setLetterFormatState({});
        }
    }

})();
