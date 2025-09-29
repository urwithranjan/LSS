lssMvcApp.controllerProvider.register("UcodeSetsPhaseTaskCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var InvalidState = false;
    //$scope.Labels = GetScreenLocalizationLabels("UcodeSetsPhaseTask");
    $scope.Labels = commonLssService.getCurrentLabels();

    commonLssService.setTitle($scope.Labels.UcodeSetsPhaseTaskHeaderTitle);
    
    var uCodeSetId = parseInt(commonLssService.getLetterFormatState().obj.UcodeSetId);
    var uPhaseId = parseInt(commonLssService.getLetterFormatState().obj.UphaseId);
    var uPhaseCd = commonLssService.getLetterFormatState().obj.UphaseCd
    var uPhaseDesc = commonLssService.getLetterFormatState().obj.UphaseDesc

    var length;
    var data;


    $scope.uCodeSetsPhaseTaskGridOptions = jQuery.extend({}, commonLssService.lssGridConfig($scope.Labels.UcodeSetsPhaseTaskGridTitle, 'uCodeSetsPhaseTaskGrid'));

    $scope.LoaduCodeSetsPhaseTaskGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getUcodePhaseTasksAPI,
                    dataType: "json",
                    data: {
                        iEnvId: EnvId,
                        uPhaseId: uPhaseId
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
                id: "UtaskId",
                fields: {
                    UtaskId: { type: "number", },
                    UphaseId: { type: "number" },
                    UtaskCd: { validation: { maxlength: 8 } },
                    UtaskDesc: { validation: { required: false, maxlength: 50 } }
                }
            }
        },

        pageSize: $scope.uCodeSetsPhaseTaskGridOptions.pageable.pageSize,

    });



    $scope.uCodeSetsPhaseTaskGridOptions.dataSource = $scope.LoaduCodeSetsPhaseTaskGrid;
    $scope.uCodeSetsPhaseTaskGridOptions.toolbar = [{ name: "create", text: $scope.Labels.AddRecord }];;
    $scope.uCodeSetsPhaseTaskGridOptions.dataBound = datalength;

    $scope.uCodeSetsPhaseTaskGridOptions.autobind = true;
    $scope.uCodeSetsPhaseTaskGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.uCodeSetsPhaseTaskGridOptions.columns = [
              { field: "UtaskId", title: $scope.Labels.UcodeSetsPhaseTaskUtaskId, hidden: true, menu: false },
              { field: "UphaseId", title: $scope.Labels.UcodeSetsPhaseTaskUphaseId, hidden: true, menu: false },
              { field: "UtaskCd", title: $scope.Labels.UcodeSetsPhaseTaskCode },
              { field: "UtaskDesc", title: $scope.Labels.UcodeSetsPhaseTaskDesc },
              { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], title: $scope.Labels.UcodeSetsPhaseTaskPageControls, width: "100px" }

    ];

    function datalength(kendoEvent) {
        length = kendoEvent.sender.dataSource._data.length;
        data = kendoEvent.sender.dataSource._data;
        commonLssService.CheckGrid($scope.Labels.UcodeSetsPhaseTaskGridTitle, 'uCodeSetsPhaseTaskGrid');
    }

    function deleteItem(e) {
        
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.UcodeSetsPhaseTaskDeleteMsg + dataItem.UtaskCd + $scope.Labels.UcodeSetsPhaseTaskDeleteMsg1,
            title: $scope.Labels.UcodeSetsPhaseTaskAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.UcodeSetsPhaseTaskYesLabel,
                    callback: function () {

                        var UtaskId = dataItem.UtaskId;
                        var activitiesResult = null;
                        var phasesResult = null;

                        $.ajax({
                            url: getUcodeTaskCountAPI,
                            data: {
                                iEnvId: EnvId,
                                uTaskCode:"",
                                uTaskId: UtaskId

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

                        if (activitiesResult.length > 0) {
                            if (activitiesResult[0].FirmCount > 0 || activitiesResult[0].BudgetCount > 0 || activitiesResult[0].InvoiceCount > 0 || activitiesResult[0].PreInvoiceCount > 0) {
                                bootbox.alert({ message: $scope.Labels.UcodeSetsPhaseTaskDeleteMsgWarning, title: $scope.Labels.UcodeSetsPhaseTaskAlert })
                                return;
                            }
                        }

                        $.ajax({
                            url: deleteUcodePhaseTaskAPI,
                            data: {
                                iEnvId: EnvId,
                                iUtaskId: UtaskId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                
                                $scope.RefreshGrid();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.UcodeSetsPhaseTaskNoLabel,
                    callback: function () {

                    }
                }
            }
        });

    }

    function insertUpdateSave(options) {

        var UtaskId = options.data.UtaskId;
        var UphaseId = options.data.UphaseId;
        var UtaskCd = options.data.UtaskCd;
        var UtaskDesc = options.data.UtaskDesc;

        var eventType = "Edit";

        if (UtaskId === 0) {
            UphaseId = uPhaseId;
            eventType = "Add";
        }
        if (validations(UtaskCd)) {
            if (checkDuplicateTaskCd(eventType, UtaskCd)) {
                $.ajax({
                    url: insertUpdateUcodePhaseTaskAPI,
                    async: false,
                    data: {
                        iEnvId: EnvId,
                        iEmployeeID: EmployeeId,
                        iUtaskid: UtaskId,
                        iUphaseId: UphaseId,
                        sUtaskCd: UtaskCd,
                        sUtaskDesc: UtaskDesc,

                    },
                    success: function (result) {

                        options.success(result);
                        bootbox.alert({ message: $scope.Labels.UcodeSetsPhaseTaskSaveMsg, title: $scope.Labels.UcodeSetsPhaseTaskSaveMsgTitle })
                        if (UtaskId == 0) {
                            $scope.RefreshGrid();
                        }
                    },
                    error: function (result) {
                    }
                });
            }
        }

    }

    function validations(UtaskCd) {
        
        
        var strMessage = $scope.Labels.UcodeSetsPhaseTaskValidationMsg + "<br>" + "<br>";
        var returnValue = true;

        if (UtaskCd.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.UcodeSetsPhaseTaskValidationMsg1 + "<br>"
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: "Alert" })

        return returnValue;
    }

    function checkDuplicateTaskCd(event, UtaskCd) {
        for (var i = 0; i < length; i++) {
            if (data[i].UtaskCd.toUpperCase() == UtaskCd.toUpperCase() && data[i].dirty == false) {
                    bootbox.alert({
                        message: $scope.Labels.UcodeSetsPhaseTaskMsgWarninig + '<br />' + '<br />' + "\u2022" + $scope.Labels.UcodeSetsPhaseTaskMsgWarninig1,
                        title: "Alert"
                    })
                    return false;
                    break;
            }

        }
        return true;

    }

    $scope.RefreshGrid = function()
    {
        var grid = $("#uCodeSetsPhaseTaskGrid").data("kendoGrid")
        grid.dataSource.read();
    }

    $scope.btnBack = function () {
        
        var objPhase =
           {
               UcodeSetId: uCodeSetId,
               UcodeSetDesc: ""
           }

        commonLssService.LetterPanelId = 'UcodeSetsPhases';
        commonLssService.SysName = "Ucode Phase";
        commonLssService.setLetterFormatState({ obj: objPhase });
    }

}]);