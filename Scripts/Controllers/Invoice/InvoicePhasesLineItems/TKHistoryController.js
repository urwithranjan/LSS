lssMvcApp.controllerProvider.register("TKHistoryCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Timekeeper History");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmTKHistory) != 'undefined')
        confirmLeavePage(event, $scope.frmTKHistory.$dirty, commonLssService.getTarget())
    });


    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.
    
    $scope.Labels = commonLssService.getCurrentLabels();
    var profileData = localStorageService.get("userProfileData");
    var _envId = profileData.EnvId;
    var _employeeId = profileData.EmployeeId;
    var lineItemInfoHelp = localStorageService.get("lineItemInfo");
    var qStrings = lineItemInfoHelp.split('.');
    $scope.TKName = "";

    $scope.gridOptionsTKHistory = jQuery.extend({}, commonLssService.lssGridConfig('LSS TK History Grid Export', 'gridTKHistory'));
    //Load timekeeper history from timekeeper_rates table
    $scope.loadTKHistoryData = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $http({
                    method: 'GET',
                    cache: false,
                    async: false,
                    url: getTimeKeeperHistoryAPI,
                    dataType: "json",
                    params: {
                        envId: _envId,
                        empId: _employeeId,
                        invoiceId: qStrings[0],
                        listSeq: qStrings[1],
                        blockSeq: qStrings[2]
                    }
                }).success(function (data) {
                    options.success(data);
                }).error(function (data) {
                    showLssMessage($scope.Labels.msgTitle, "Error occurred while getting the data.");
                });
            },
        },
        pageSize: $scope.gridOptionsTKHistory.pageable.pageSize,
        schema: {
            model: {
                id: "Id",
                fields: {
                    TKName: { editable: false, nullable: false },
                    TKCode: { editable: false, nullable: false },
                    EffectiveDate: { editable: false, nullable: false },
                    ExpiryDate: { editable: false, nullable: false },
                    HourlyRate: { editable: false, nullable: false },
                    ApprovalIndicator: { editable: true, nullable: false },
                    TKCategoryCode: { editable: true, nullable: false },
                    TKRateId: { editable: false, nullable: false },
                    TKLOBCode: { editable: false, nullable: false },
                    TKMatterId: { editable: false, nullable: false },
                    TKApprovalIndicator: { editable: false, nullable: false },
                    TKDivision: { editable: false, nullable: false },
                    TKDivisionOffice: { editable: false, nullable: false }
                }
            }
        }
    });

    $scope.gridOptionsTKHistory.dataSource = $scope.loadTKHistoryData;
    $scope.gridOptionsTKHistory.autoBind = true;

    $scope.gridOptionsTKHistory.columns = [
                {
                    field: "TKDivision", title: $scope.Labels.grdColDivision, width: 100, resizable: false, minScreenWidth: mobileWidth
                },
                {
                    field: "TKDivisionOffice", title: $scope.Labels.grdColDivOffice, width: 80, resizable: false, minScreenWidth: mobileWidth
                },
                {
                    field: "TKLOBCode", title: $scope.Labels.grdColLOB, width: 70, resizable: false, minScreenWidth: mobileWidth
                },
                {
                    field: "TKMatterId", title: $scope.Labels.grdColMatterId, width: 50
                },
                {
                    field: "EffectiveDate", title: $scope.Labels.grdColEffDate, width: 50, minScreenWidth: mobileWidth
                },
                {
                    field: "ExpiryDate", title: $scope.Labels.grdColExpDate, width: 50, minScreenWidth: mobileWidth
                },
                {
                    field: "HourlyRate", title: $scope.Labels.grdColRate, width: 50
                },
                {
                    field: "ApprovalIndicator", title: $scope.Labels.grdColApproval, width: 70, editor: ApprovalIndicatorDropDown
                },
                {
                    field: "TKCategoryCode", title: $scope.Labels.grdColCategory, width: 100, editor: CategoryDropDown
                },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }], title: "", width: "80px" } ];

    $scope.gridOptionsTKHistory.editable = {
        mode: "inline",
        confirmation: false
    };

    var SelectedLineItemTkHistory;
    $scope.gridOptionsTKHistory.selectable = true;

    $scope.gridOptionsTKHistory.change = function (e) {
        SelectedLineItemTkHistory = this.dataItem(this.select());
    }

    //Edit timekeerper history in selected row
    $scope.gridOptionsTKHistory.edit = function (e) {
            SelectedLineItemTkHistory = e.model;
    }

    //Save timekeeper history
    $scope.gridOptionsTKHistory.save = function (e) {
        $.ajax({
            url: updateTimeKeeper,
            data: {
            envId: profileData.EnvId,
            tkRateId: SelectedLineItemTkHistory.TKRateId,
            tkCd: SelectedLineItemTkHistory.TKCategoryCode,
            ApprovalInd: SelectedLineItemTkHistory.ApprovalIndicator,
            empId: profileData.EmployeeId },
            dataType: "json",
            async: false,
            success: function (result) {
                showLssMessage($scope.Labels.msgTitle, $scope.Labels.msgSaveConfirmation);
                $scope.gridOptionsTKHistory.dataSource.read();
                //$scope.gridOptionsTKHistory.dataSource.page(1);
            },
            error: function (result) {
                alert("Unable to update timekeeper history");
            }
        });
    }

    //On cancel edit row button, refresh grid datasource
    $scope.gridOptionsTKHistory.cancel = function (e) {
        $scope.gridOptionsTKHistory.dataSource.read();
        $scope.gridOptionsTKHistory.dataSource.page(1);
    }

    $scope.gridOptionsTKHistory.resizable = true;

    //On grid data bound display Timekeeper name and initials in bracket
    $scope.gridOptionsTKHistory.dataBound = function (e) {
        var dsData = this.dataSource.data();
        if (dsData !== null && dsData.length > 0) {
            $scope.TKName = "(" + dsData[0].TKCode + ") - " + dsData[0].TKName;
        }
        commonLssService.CheckGrid('LSS TK History Grid Export', 'gridTKHistory');
    }

    //Embed Approval Indicator Dropdownlist in Grid
    function ApprovalIndicatorDropDown(container, options) {
        $('<input name="ApprovalInd" required data-required-msg="Approval Indicator selection is required!" data-text-field="CategoryDesc" data-value-field="CategoryId" data-bind="value:' + options.field + '"/>')
          .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "CategoryDesc",
                dataValueField: "CategoryId",
                dataSource: $scope.LoadApprovalInd
            });
    }

    //Embed Category Code Dropdownlist in Grid
    function CategoryDropDown(container, options) {
        $('<input name="Category" required data-required-msg="Category selection is required!" data-text-field="CategoryDesc" data-value-field="CategoryId" data-bind="value:' + options.field + '"/>')
          .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "CategoryDesc",
                    dataValueField: "CategoryId",
                dataSource: $scope.LoadCategoryCode
            });
    }

    //Load Approval Indicator Dropdownlist
    $scope.LoadApprovalInd = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $http({
                    method: 'GET',
                    cache: false,
                    async: false,
                    url: getApprovalInd,
                    dataType: "json",
                    params: {
                        envId: _envId
                    }
                }).success(function (data) {
                    options.success(data);
                }).error(function (data) {
                    showLssMessage($scope.Labels.msgTitle, "Error occurred while getting the data.");
                });
            }
        }
    });

    //Load Category Code Dropdownlist
    $scope.LoadCategoryCode = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $http({
                    method: 'GET',
                    cache: false,
                    async: false,
                    url: getTimeKeeperCategoryCodes,
                    dataType: "json",
                    params: {
                        envId: _envId
                    }
                }).success(function (data) {
                    options.success(data);
                }).error(function (data) {
                    showLssMessage($scope.Labels.msgTitle, "Error occurred while getting the data.");
                });
            }
        }
    });

    //Close Timekeeper History Popup
    $scope.CloseTKHistoryWindow = function () {
        localStorageService.remove("lineItemInfo");
        window.parent.$("#dialogTKHistory").data("kendoWindow").close();
    }

}]);