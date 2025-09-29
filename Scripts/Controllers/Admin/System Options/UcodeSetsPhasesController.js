lssMvcApp.controllerProvider.register("UcodeSetsPhasesCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    
    //$scope.Labels = GetScreenLocalizationLabels("UcodeSetPhases");
    $scope.Labels = commonLssService.getCurrentLabels();

    commonLssService.setTitle("Ucode Phases");

    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var InvalidState = false;
       
    var uCodeSetIdvar =  parseInt(commonLssService.getLetterFormatState().obj.UcodeSetId);
    //var uCodeSetDesc = commonLssService.getLetterFormatState().obj.UCodeSetDesc;

    var length;
    var data;


    $scope.uCodeSetsPhasesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig($scope.Labels.UcodeSetPhasesGridTitle, 'uCodeSetsPhasesGrid'));

    $scope.LoaduCodeSetsPhasesGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },

            read: function (options) {
                $.ajax({
                    url: getUcodePhasesDataAPI,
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
                id: "UphaseId",
                fields: {
                    UphaseId: { type: "number" },
                    UcodeSetId: { type: "number" },
                    UphaseCd: { validation: { maxlength:8 } },
                    UphaseDesc: { validation: { required: false, maxlength: 50 } }
                }
            }
        },

        pageSize: $scope.uCodeSetsPhasesGridOptions.pageable.pageSize,

    });

    $scope.uCodeSetsPhasesGridOptions.dataSource = $scope.LoaduCodeSetsPhasesGrid;
    $scope.uCodeSetsPhasesGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.uCodeSetsPhasesGridOptions.dataBound = datalength;

    $scope.uCodeSetsPhasesGridOptions.autobind = true;
    $scope.uCodeSetsPhasesGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.uCodeSetsPhasesGridOptions.columns = [
              { field: "UphaseId", title: $scope.Labels.UcodeSetPhasesUphaseId, hidden: true, menu: false },
              { field: "UcodeSetId", title: $scope.Labels.UcodeSetPhasesUcodeSetId, hidden: true, menu: false },
              { field: "UphaseCd", title: $scope.Labels.UcodeSetPhasesCode },
              { field: "UphaseDesc", title: $scope.Labels.UcodeSetPhasesDesc },
               { field: "", title: $scope.Labels.UcodeSetPhasesTask, template: " <a href='' class='link' ng-click='goToPhaseTask(\"task\"\,\"#=UcodeSetId#\"\,\"#=UphaseId#\"\,\"#=UphaseCd#\"\,\"#=UphaseDesc#\")'>" + $scope.Labels.SysUCodeTask + "</a> " },
              { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], title: $scope.Labels.UcodeSetPhasesPageControls, width: "100px" }

    ];

    function datalength(kendoEvent) {
        length = kendoEvent.sender.dataSource._data.length;
        data = kendoEvent.sender.dataSource._data;
        commonLssService.CheckGrid($scope.Labels.UcodeSetPhasesGridTitle, 'uCodeSetsPhasesGrid');
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.UcodeSetPhasesDeleteMsg + dataItem.UphaseCd + $scope.Labels.UcodeSetPhasesDeleteMsg1,
            title: $scope.Labels.UcodeSetPhasesAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.UcodeSetPhasesYesLabel,
                    callback: function () {

                        var UphaseId = dataItem.UphaseId;
                        var activitiesResult = null;
                        var phasesResult = null;

                        $.ajax({
                            url: getUcodePhaseTasksAPI,
                            data: {
                                iEnvId: EnvId,
                                uPhaseId: UphaseId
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
                            bootbox.alert({ message: $scope.Labels.UcodeSetPhasesDeleteMsgWarning, title: $scope.Labels.UcodeSetPhasesAlert })
                            return;
                        }

                        $.ajax({
                            url: deleteUcodePhaseAPI,
                            data: {
                                iEnvId: EnvId,
                                iUcodePhaseId: UphaseId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                // bootbox.dialog({ message: "Record deleted successfully ", title: "Alert" });
                                $scope.RefreshGrid();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.UcodeSetPhasesNoLabel,
                    callback: function () {

                    }
                }
            }
        });
    }

    function insertUpdateSave(options) {

        var UphaseId = options.data.UphaseId;
        var UcodeSetId = options.data.UcodeSetId;
        var UphaseCd = options.data.UphaseCd;
        var UphaseDesc = options.data.UphaseDesc;
        var eventType = "Edit";

        if (UphaseId === 0) {
            UcodeSetId = uCodeSetIdvar;
            eventType = "Add";
        }
        if (validations(UphaseCd)) {
            if (checkDuplicateUphaseCd(eventType, UphaseCd)) {
                $.ajax({
                    url: insertUpdateUcodePhaseAPI,
                    async: false,
                    data: {
                        iEnvId: EnvId,
                        iEmployeeID: EmployeeId,
                        iUphaseId: UphaseId,
                        iUcodeSetId: UcodeSetId,
                        sUphaseCd: UphaseCd,
                        sUphaseDesc: UphaseDesc,
                    },
                    success: function (result) {

                        options.success(result);
                        bootbox.alert({ message: $scope.Labels.UcodeSetPhasesSaveMsg, title: $scope.Labels.UcodeSetPhasesSaveMsgTitle })
                        if (UphaseId == 0) {
                            $scope.RefreshGrid();
                        }
                    },
                    error: function (result) {

                    }
                });
            }
        }

    }

    function validations(UphaseCd) {
        var strMessage = $scope.Labels.UcodeSetPhasesValidationMsg + "<br>" + "<br>";
        var returnValue = true;

        if (UphaseCd.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.UcodeSetPhasesValidationMsg1 + "<br>"
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: "Alert" })

        return returnValue;
    }

    function checkDuplicateUphaseCd(event, UphaseCd) {
  
        for (var i = 0; i < length; i++) {
            if (data[i].UphaseCd.toUpperCase() == UphaseCd.toUpperCase() && data[i].dirty == false) {
                    bootbox.alert({
                        message: $scope.Labels.UcodeSetPhasesMsgWarninig + '<br />' + '<br />' + "\u2022" + $scope.Labels.UcodeSetPhasesMsgWarninig1,
                        title: "Alert"
                    })
                    return false;
                    break;
            }
        }
        return true;

    }

    $scope.goToPhaseTask = function (task, uCodeSetId, uPhaseId, uPhaseCd, uPhaseDesc)
    {

        var objPhaseTask =
            {
                UcodeSetId:uCodeSetId,
                UphaseId: uPhaseId,
                UphaseCd: uPhaseCd,
                UphaseDesc:uPhaseDesc 
            }

        commonLssService.LetterPanelId = 'UcodeSetsPhaseTask';
        commonLssService.SysName = "Ucode Phase Task";
        commonLssService.setLetterFormatState({ obj: objPhaseTask });
        
    }

    $scope.RefreshGrid = function()
    {
        var grid = $("#uCodeSetsPhasesGrid").data("kendoGrid")
        grid.dataSource.read();
    }

    $scope.btnBackEvent = function ()
    {
        commonLssService.LetterPanelId = 'UcodeSets';
        commonLssService.SysName = "Ucode Sets";
        commonLssService.setLetterFormatState({});
    }


}]);