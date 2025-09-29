
lssMvcApp.controllerProvider.register("InvoiceRecapFormatCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Invoice Recap Format");
    var Env = localStorageService.get("userProfileData").EnvId;
    var divId = localStorageService.get("userProfileData").CompanyId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var letterType = localStorageService.get("letterType");
    var gridDivId = 0;
    var gridLobCd = ' ';
    var gridOfcCd = ' ';

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.SearchData = { divisionID: 0, divisonLOB: '', divisonOffice: 0 }

    gridDivId = $scope.SearchData.divisionID;
    gridLobCd = $scope.SearchData.divisonLOB;
    gridOfcCd = $scope.SearchData.divisonOffice;


    $scope.Search = function () {

        gridDivId = $scope.SearchData.divisionID;
        gridLobCd = $scope.SearchData.divisonLOB;
        gridOfcCd = $scope.SearchData.divisonOffice;
        var grid = $("#InvoiceRecapFormatGrid").data("kendoGrid")
        grid.dataSource.read();

    }
    if (letterType == 1) {
        $scope.InvoiceRecapFormatGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Recap Format Grid Export', 'InvoiceRecapFormatGrid'));
    } else if (letterType == 2) {
        $scope.InvoiceRecapFormatGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Reconsideration Recap Format Grid Export', 'InvoiceRecapFormatGrid'));
    } else if (letterType == 3) {
        $scope.InvoiceRecapFormatGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Notification Letter Format Export', 'InvoiceRecapFormatGrid'));
    } else if (letterType == 4) {
        $scope.InvoiceRecapFormatGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Appeal Recap Format Grid Export', 'InvoiceRecapFormatGrid'));
    } else if (letterType == 5) {
        $scope.InvoiceRecapFormatGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Data Summary Format Grid Export', 'InvoiceRecapFormatGrid'));
    } else {
        $scope.InvoiceRecapFormatGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Letter Format Grid Export', 'InvoiceRecapFormatGrid'));
    }
    $scope.LoadInvoiceRecapGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getdivisionandLob,
                    dataType: "json",
                    data: {
                        Envid: Env,
                        divId: gridDivId,
                        lobCd: gridLobCd,
                        LetterType: letterType,
                        divOfficeId: gridOfcCd == '' ? 0 : gridOfcCd

                    },


                    success: function (result) {
                        $scope.source = angular.toJson(result.Table);
                        $scope.source = JSON.parse($scope.source);
                        options.success($scope.source);
                    },
                    error: function (result) {

                    }
                });
            },
            sort: ({ field: "DIVISION", dir: "asc" })
        },
        schema: {
            model: {
                id: "DivLobFormatId",

            }
        },
        pageSize: $scope.InvoiceRecapFormatGridOptions.pageable.pageSize,
    });

    $scope.InvoiceRecapFormatGridOptions.dataSource = $scope.LoadInvoiceRecapGrid;

    $scope.InvoiceRecapFormatGridOptions.autobind = true;
    $scope.InvoiceRecapFormatGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.InvoiceRecapFormatGridOptions.columns = [

              { field: "DivLobFormatId", title: " ", hidden: true, menu: false },
              { field: "divId", title: " ", hidden: true, menu: false },
              { field: "DivLOBId", title: " ", hidden: true, menu: false },
              { field: "DivOfficeId", title: " ", hidden: true, menu: false },
              { field: "DIVISION", title: $scope.Labels.AdminCommonLetterDivision },
              { field: "LOB", title: $scope.Labels.AdminCommonLetterDivisionLOB },
              { field: "OFFICE", title: $scope.Labels.lblDivisionOffice },
              { field: "InvoiceRecapFormat_Id", title: "InvoiceRecapFormat_Id", hidden: true, menu: false },

                {
                    template: $("#EditFormatLetter").html(),
                    title: "",
                    filterable: false,
                    groupable: false,
                    menu: false,
                    width: "120px"
                },

              {
                  command: [{ text: " ", imageClass: "k-icon k-delete", click: deleteItem }],
                  title: "",
                  filterable: false,
                  groupable: false,
                  menu: false,
                  width: "100px"
              }

            //{
            //    command: [{
            //        name: "edit", text: {
            //            edit: " ", cancel: " ", update: " "
            //        }
            //    }, {
            //        text: " ", imageClass: "k-icon k-delete", click: deleteItem
            //    }], title: "", width: "100px", menu: false
            //},    

    ];

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.AdminCommonLetterDeleteConfirmation,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var DivLobFormatId = dataItem.DivLobFormatId;
                        $.ajax({
                            url: deleteDivLOBFormat,
                            data: {
                                envId: Env,
                                divLOBFormatId: DivLobFormatId

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#InvoiceRecapFormatGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });

    }
  
    $scope.editFormat = function (dataItem) {
        //if (letterType !== "5") {
        var Letterobj = {
            Division: dataItem.DIVISION,
            LOBId: dataItem.DivLOBId,
            DivLobFormatId: dataItem.DivLobFormatId,
            InvoiceRecapFormatId: dataItem.InvoiceRecapFormat_Id,
            LOB: dataItem.LOB,
            DivId: dataItem.divId,
            OfcId: dataItem.DivOfficeId,
            Header: $scope.Labels.AdminCommonLetterEditHeader
        }
        if (letterType == "5") {
            commonLssService.LetterPanelId = 'MatterDataSummaryConfig';
            commonLssService.setLetterFormatState({ obj: Letterobj });

        } else if (letterType != 3) {
            commonLssService.LetterPanelId = 'AddFormat';
            commonLssService.setLetterFormatState({ obj: Letterobj });
        }
        else {
            commonLssService.LetterPanelId = 'EditNotificationFormat';
            commonLssService.setLetterFormatState({ obj: Letterobj });
        }
        //} else {
        //    $scope.viewPermissions(0);            
        //}

    }

    $scope.AddFormat = function (dataItem) {
        //if (letterType !== "5") {
            var Letterobj = {
                Division: 0,
                LOBId: '',
                DivLobFormatId: 0,
                InvoiceRecapFormatId: 0,
                LOB: '',
                DivId: 0,
                OfcId: 0,
                Header: $scope.Labels.AdminCommonLetterAddHeader
            }
            if (letterType == "5") {
                commonLssService.LetterPanelId = 'MatterDataSummaryConfig';
                commonLssService.setLetterFormatState({ obj: Letterobj });

            } else 
            if (letterType != 3) {
                commonLssService.LetterPanelId = 'AddFormat';
                commonLssService.setLetterFormatState({ obj: Letterobj });
            }
            else {
                commonLssService.LetterPanelId = 'EditNotificationFormat';
                commonLssService.setLetterFormatState({ obj: Letterobj });
            }
        //}
        //else {
        //    $scope.viewPermissions(7);
        //}

    }
}]);