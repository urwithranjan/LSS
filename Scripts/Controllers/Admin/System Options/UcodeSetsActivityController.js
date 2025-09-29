lssMvcApp.controllerProvider.register("UcodeSetsActivityCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    //$scope.Labels = GetScreenLocalizationLabels("UcodeSetsActivity");
    $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle($scope.Labels.UcodeSetsActivityHeaderTitle);
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var InvalidState = false;

    var uCodeSetIdvar = parseInt(commonLssService.getLetterFormatState().obj.UcodeSetId);
    var uCodeSetDesc = commonLssService.getLetterFormatState().obj.UcodeSetDesc;

    var length;
    var data;

        
    $scope.uCodeSetsActivityGridOptions = jQuery.extend({}, commonLssService.lssGridConfig($scope.Labels.UcodeSetsActivityGridTitle, 'uCodeSetsActivityGrid'));

    $scope.LoaduCodeSetsActivityGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getUcodeActivitiesDataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: EnvId,
                        uCodeSetId: uCodeSetIdvar
                    },
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            },

            create: function (options) {
                insertUpdateSave(options);
            },

            update: function (options) {
                insertUpdateSave(options);
            },

        },

        schema: {
            model: {
                id: "UactivityId",
                fields: {
                    UactivityId : {type : "number"},
                    UcodeSetId: {type : "number" },
                    UactivityCd: { validation: { required: true, maxlength: 8 } },
                    UactivityDesc: {validation: { required: false,maxlength:50 } }
                }
            }
        },

        pageSize: $scope.uCodeSetsActivityGridOptions.pageable.pageSize,

    });



    $scope.uCodeSetsActivityGridOptions.dataSource = $scope.LoaduCodeSetsActivityGrid;
    $scope.uCodeSetsActivityGridOptions.toolbar = [{ name: "create", text: $scope.Labels.AddRecord }];
    $scope.uCodeSetsActivityGridOptions.dataBound = datalength;

    $scope.uCodeSetsActivityGridOptions.autobind = true;
    $scope.uCodeSetsActivityGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.uCodeSetsActivityGridOptions.columns = [
              { field: "UactivityId", title: $scope.Labels.UcodeSetsActivityUactivityId, hidden: true, menu: false },
              { field: "UcodeSetId", title: $scope.Labels.UcodeSetsActivityUcodeSetId, hidden: true, menu: false },
              { field: "UactivityCd", title: $scope.Labels.UcodeSetsActivityCode },
              { field: "UactivityDesc", title: $scope.Labels.UcodeSetsActivityDesc },
              { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], title: $scope.Labels.UcodeSetsActivityPageControls, width: "100px" }

    ];

    function datalength(kendoEvent) {
        length = kendoEvent.sender.dataSource._data.length;
        data = kendoEvent.sender.dataSource._data;
        commonLssService.CheckGrid($scope.Labels.UcodeSetsActivityGridTitle, 'uCodeSetsActivityGrid');
    }

    function deleteItem(e) {
        
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.UcodeSetsActivityDeleteMsg + dataItem.UactivityCd + $scope.Labels.UcodeSetsActivityDeleteMsg1,
            title: $scope.Labels.UcodeSetsActivityAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.UcodeSetsActivityYesLabel,
                    callback: function () {

                        var UactivityId = dataItem.UactivityId;
                        var activitiesResult = null;
                        var phasesResult = null;

                        $.ajax({
                            url: getUcodeActivityCountAPI,
                            data: {
                                iEnvId: EnvId,
                                uActivityCode : "", 
                                uActivityId: UactivityId

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                activitiesResult = result
                            },
                            error: function (result) {
                                result;
                            }
                        });
                        
                        if (activitiesResult.length > 0)
                        {
                            if( activitiesResult[0].OfficeCount > 0 || activitiesResult[0].FirmCount > 0 || activitiesResult[0].BudgetCount > 0 || activitiesResult[0].InvoiceCount > 0|| activitiesResult[0].PreInvoiceCount > 0)
                                {
                                bootbox.alert({ message: $scope.Labels.UcodeSetsActivityDeleteMsgWarning, title: $scope.Labels.UcodeSetsActivityAlert })
                                return;
                                }
                        }

                        $.ajax({
                            url: deleteUcodeActivityAPI,
                            data: {
                                iEnvId: EnvId,
                                uCodeActivityId: UactivityId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                // bootbox.dialog({ message: "Record deleted successfully ", title: "Alert" });
                                var grid = $("#uCodeSetsActivityGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.UcodeSetsActivityNoLabel,
                    callback: function () {

                    }
                }
            }
        });

    }

    function insertUpdateSave(options)
    {
              
        var UactivityId = options.data.UactivityId;
        var UcodeSetId = options.data.UcodeSetId;
        var UactivityCd = options.data.UactivityCd;
        var UactivityDesc = options.data.UactivityDesc;
        var eventType = "Edit";

        if (UactivityId === 0)
        {
            UcodeSetId = uCodeSetIdvar;
            eventType = "Add";
        }
        if (validations(UactivityCd)) {
            if (checkDuplicateUactivityCd(eventType, UactivityCd)) {
                $.ajax({
                    url: insertUpdateUcodeActivityAPI,
                    async: false,
                    data: {
                        iEnvId: EnvId,
                        iEmployeeID: EmployeeId,
                        iUactivityId: UactivityId,
                        iUcodeSetId: UcodeSetId,
                        sUactivityCd: UactivityCd,
                        sUactivityDesc: UactivityDesc,
                    },
                    success: function (result) {

                        options.success(result);
                        bootbox.alert({ message: $scope.Labels.UcodeSetsActivitySaveMsg, title: $scope.Labels.UcodeSetsActivitySaveMsgTitle })
                        if (UactivityId == 0) {
                            var grid = $("#uCodeSetsActivityGrid").data("kendoGrid")
                            grid.dataSource.read();
                        }
                    },
                    error: function (result) {
                    }
                });
            }
        }

    }

    function validations(UactivityCd) {
        var strMessage = $scope.Labels.UcodeSetsActivityValidationMsg + "<br>" + "<br>";
        var returnValue = true;

        if (UactivityCd.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.UcodeSetsActivityValidationMsg1 + "<br>"
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: $scope.Labels.UcodeSetsActivityAlert })

        return returnValue;
    }

    function checkDuplicateUactivityCd(event, UactivityCd) {
       
        for (var i = 0; i < length; i++) {
            if (data[i].UactivityCd.toUpperCase() == UactivityCd.toUpperCase() && data[i].dirty == false) {
                    bootbox.alert({
                        message: $scope.Labels.UcodeSetsActivityMsgWarninig + '<br />' + '<br />' + "\u2022" + $scope.Labels.UcodeSetsActivityMsgWarninig1,
                        title: $scope.Labels.UcodeSetsActivityAlert
                    })
                    return false;
                    break;
            }

        }
        return true;

    }

    $scope.btnBackEvent = function () {
        commonLssService.LetterPanelId = 'UcodeSets';
        commonLssService.SysName = "Ucode Sets";
        commonLssService.setLetterFormatState({});
    }
  

}]);