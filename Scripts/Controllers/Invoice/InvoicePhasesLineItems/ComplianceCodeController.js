lssMvcApp.controllerProvider.register("ComplianceCodeCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Compliance Code");
        $scope.$on("$locationChangeStart", function (event) {
            if (typeof ($scope.frmComplianceCode) != 'undefined')
                confirmLeavePage(event, $scope.frmComplianceCode.$dirty, commonLssService.getTarget())
        });


        var EnvId = localStorageService.get("userProfileData").EnvId;
        var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

        //var url = window.location.hash;
        //var Querystring = url.substring(url.lastIndexOf('/') + 1);
        //var InvoiceId = Querystring.split(",")[0];
        //var ParentScreen = Querystring.split(",")[1];


        var params = commonLssService.getPopupParameters();
        if (params != undefined) {
       
            var InvoiceId = params.InvId;
            var ParentScreen = params.ParentScreen;
        }

        var appliedCompCode;
        if (localStorageService.get("AppliedCompCodeAry") != null)
            appliedCompCode = localStorageService.get("AppliedCompCodeAry");

        localStorageService.add("SelectedCompCodes", null);
       // $('#layoutHeader').hide(); //Hide the layout header.
       // $('#layoutFooter').hide(); //Hide the layout footer.

        $scope.Labels = commonLssService.getCurrentLabels();
        var data = [];
        $scope.checkBoxes = [];

        var _currentInvoiceId = InvoiceId;

        $scope.CompCodeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Compliance Code Grid Export', 'CompCodeGrid'));

        var phaseCode = (ParentScreen === "GlobalUpdate") ? "" : localStorageService.get("invPhaseCode")

        // Compliance Code List Grid
        $scope.CompCodeGridOptions.dataSource = {
            transport: {
                read: {
                    url: getComplianceCodesAPI,
                    data: {
                        iEnvId: EnvId,
                        invoiceId: _currentInvoiceId,
                        CurrentPhaseCode: phaseCode
                    }
                }
            },
            pageSize: $scope.CompCodeGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "ComplianceCd"
                }
            }

        };

        //$scope.CompCodeGridOptions.pageable = {
        //    pageSize: $scope.CompCodeGridOptions.pageable.pageSize,
        //    input: true,
        //    numeric: true,
        //    previousNext: true
        //};

        $scope.CompCodeGridOptions.autobind = true;
        $scope.CompCodeGridOptions.dataBound = CompCodeBound;

        $scope.CompCodeGridOptions.columns = [
                     { template: $("#CheckBox").html(), title: " ", width: "50px" },
                     { field: "ComplianceCd", title: $scope.Labels.CompCode, width: "50px" },
                     { field: "LineItemType", title: $scope.Labels.LineItemType, width: "50px" },
                     { field: "ComplianceDesc", title: $scope.Labels.Description, minScreenWidth: mobileWidth, width: "250px"},
                     { field: "RedTypeCD", title: $scope.Labels.RedType, minScreenWidth: mobileWidth, width: "50px" },
                     { field: "MaxRate", title: $scope.Labels.MaxRate, width: "50px" },
                     { field: "MaxUnits", title: $scope.Labels.MaxUnits, width: "50px" }
        ];

        function CompCodeBound(kendoEvent) {
            commonLssService.CheckGrid('LSS Compliance Code Grid Export', 'CompCodeGrid');
            var length = kendoEvent.sender.dataSource._data.length;
            var dataAll = kendoEvent.sender.dataSource._data;

            var view = this.dataSource.view();
            if (appliedCompCode != null && appliedCompCode.length > 0) {
                for (var i = 0; i < length; i++) {
                    var CompCode = dataAll[i].ComplianceCd;
                    for (var j = 0; j < appliedCompCode.length; j++) {
                        if (CompCode === appliedCompCode[j]) {
                            $("#" + CompCode).prop("disabled", true);
                            $("#" + CompCode).prop("checked", true);
                            //if (ParentScreen !== "GlobalUpdate")
                                data.push(dataAll[i]);
                        }

                    }
                }
            }

            for (var i = 0; i < view.length; i++) {
                if (checkedIds[view[i].ComplianceCd]) {
                    this.tbody.find("tr[data-uid='" + view[i].uid + "']")
                    .find(".checkbox")
                    .prop("checked", true);
                }
            }

        }

        var checkedIds = {};

        $scope.change = function (dataItem, status, ComplianceCd, RedTypeCD) {
            checkedIds[dataItem.ComplianceCd] = status;

            if (!status) {
                data = $.grep(data, function (item, index) {
                    return (item.ComplianceCd !== ComplianceCd);
                });

            }

            if (status) {
                data.push(dataItem);
            }
        }

        $scope.Apply = function () {
            if (data.length == 0) {
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.NoComplianceCodeMsg);
            }else{
                localStorageService.add("SelectedCompCodes", data);
                localStorageService.add("AppliedCompCodeAry", null);
                if (ParentScreen == "GlobalUpdate")
                    window.parent.$("#dialogCompCode1").data("kendoWindow").close();
                else
                    window.parent.$("#dialogCompCode").data("kendoWindow").close();
            }          
        }

        $scope.Cancel = function () {
            if (ParentScreen == "GlobalUpdate")
                window.parent.$("#dialogCompCode1").data("kendoWindow").close();
            else {
                window.parent.$("#dialogCompCode").data("kendoWindow").close();
            }
        }
    });

}]);