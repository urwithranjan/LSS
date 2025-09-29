lssMvcApp.controllerProvider.register("AdminPageCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Admin Page");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.
    $scope.tables = [];
    $scope.showResultsDiv = false;
    $scope.txtQueryVal = '';
    $scope.lblErrVal = '';
    $scope.Clear = function () {
        $scope.txtQueryVal = "";
        $scope.tables = [];
        $scope.showResultsDiv = false;
        $scope.lblErrVal = "";
    }

    $scope.checkCommand = function () {
        var qry = $scope.txtQueryVal;
        var trimmedqry = qry.replace(/^\s+|\s+$/g, "")
        if (trimmedqry != '') {
            //deepali
            if (trimmedqry.indexOf("insert ") >= 0 || trimmedqry.indexOf("update ") >= 0 || trimmedqry.indexOf("delete ") >= 0 || trimmedqry.indexOf("insert\r\n") >= 0 || trimmedqry.indexOf("update\r\n") >= 0 || trimmedqry.indexOf("delete\r\n") >= 0) {
                $scope.lblErrVal = "Only select queries allowed.";
                $("#lblErr").css('color', 'red');
            }
            else {
                $scope.Go();
            }
        }
        else {
            $("#lblErr").css('color', 'red');
            $scope.lblErrVal = "Please enter query.";
        }
    }

    $scope.Go = function () {
        $scope.showResultsDiv = true;
        $scope.lblErrVal = "";
        var obj = new Object();
        obj.query = $scope.txtQueryVal;
        $.ajax({
            url: getAdminPageDataAPI,
            type: "GET",
            contentType: "application/json",
            data: obj,
            async: false,
            cache: false,
            success: function (result) {
                if (typeof result.Table === 'undefined' && typeof result.APIErrTable === 'undefined') {
                    $scope.lblErrVal = "Query Executed Successfully.";
                    $("#lblErr").css('color', 'black');
                }

                else if (typeof result.Table === 'undefined' && result.APIErrTable[0] != 'undefined') {
                    $scope.lblErrVal = result.APIErrTable[0].ErrMsg;
                    $("#lblErr").css('color', 'red');
                }
                
                else {
                    //$scope.tables = [];
                    //result = JSON.parse(angular.toJson(result.Table));
                    //$scope.tables.push({ rows: Object.values(result), cols: Object.keys(result[0]) });
                    //$scope.tables = $scope.tables[0];
                    $scope.tables = [];
                    result = result.Table;
                    $scope.tables.push({ rows: result, cols: Object.keys(result[0]) });
                    $scope.tables = $scope.tables[0];
                    
                }
            },
            error: function (result) {

            }
        });        
    }

}]);
