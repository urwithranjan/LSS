
lssMvcApp.controllerProvider.register("UcodeSetsCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Ucode Sets");

    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var InvalidState = false;
    var preventAction = false;
    $scope.Labels = commonLssService.getCurrentLabels();


    $scope.ucodeSetsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig($scope.Labels.UcodeSetsGridTitle, 'uCodeSetsHomeGrid'));

    $scope.LoaduCodeSetsGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getUcodeSetsDataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: EnvId
                    },
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            },

            create: function (options) {
                preventAction = false;
                var uCodeSetId = options.data.UcodeSetId;
                var uCodeSetDesc = options.data.UcodeSetDesc;
                var activitiesPhases = options.data.ActivitiesPhases;
                insertUpdateSave(EnvId, EmployeeId, uCodeSetId, uCodeSetDesc, options)
            },

            update: function (options) {
                preventAction = false;
                var uCodeSetId = options.data.UcodeSetId;
                var uCodeSetDesc = options.data.UcodeSetDesc;
                var activitiesPhases = options.data.ActivitiesPhases;
                insertUpdateSave(EnvId, EmployeeId, uCodeSetId, uCodeSetDesc, options)
            },

        },

        schema: {
            model: {
                id: "UcodeSetId",
                fields: {
                    UcodeSetId: { type: "number", editable: false },
                    UcodeSetDesc: { validation: {  maxlength: 50 } },
                    ActivitiesPhases: { editable: false }
                }
            }
        },

        pageSize: $scope.ucodeSetsGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    $scope.ucodeSetsGridOptions.dataSource = $scope.LoaduCodeSetsGrid;
    $scope.ucodeSetsGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];

    $scope.ucodeSetsGridOptions.autobind = true;
    $scope.ucodeSetsGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.ucodeSetsGridOptions.columns = [

              {
                  field: "UcodeSetId", title: $scope.Labels.SysUcodeSetsId,
                  attributes: { "class": "textalignright" }
              },
              { field: "UcodeSetDesc", title: $scope.Labels.SysUcodeSetsDescription },
              { field: "ActivitiesPhases", title: $scope.Labels.SysUcodeSetsActivitiesPhases, template: "# if (data.ActivitiesPhases === 'Activities/Phases') { # <a href='' class='link' ng-click='goToPhaseorActivities(\"Activities\"\,\"#=UcodeSetId#\"\,\"#=UcodeSetDesc#\")'>" + $scope.Labels.SysUCodeAct + "</a> &nbsp; <a href='' class='link' ng-click='goToPhaseorActivities(\"Phases\"\,\"#=UcodeSetId#\"\,\"#=UcodeSetDesc#\")'>" + $scope.Labels.SysUCodePhases + "</a> # }  else { # <a href='' class='link' ng-click='goToPhaseorActivities(\"#=ActivitiesPhases#\"\,\"#=UcodeSetId#\"\,\"#=UcodeSetDesc#\")'>#=ActivitiesPhases#</a> # } #" },
              {
                  command: [
                        { name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                        { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }
                  ],
                  title: "",
                  filterable: false,
                  groupable: false,
                  menu: false,
                  width: "100px"
              }
    ];

    $scope.ucodeSetsGridOptions.edit = function (e) {
        preventAction = true;
    };

    $scope.ucodeSetsGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.ucodeSetsGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.ucodeSetsGridOptions.dataBound = function () {
        commonLssService.CheckGrid($scope.Labels.UcodeSetsGridTitle, 'uCodeSetsHomeGrid');
        preventAction = false;
    };

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.UcodeSetsDeleteMsg1 + dataItem.UcodeSetId + $scope.Labels.UcodeSetsDeleteMsg2,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {

                        var uCodeSetId = dataItem.UcodeSetId;
                        var activitiesResult = null;
                        var phasesResult = null;

                        $.ajax({
                            url: getUcodeActivitiesDataAPI,
                            data: {
                                iEnvId: EnvId,
                                uCodeSetId: uCodeSetId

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
                            showLssNotification('', $scope.Labels.UcodeSetsActivityMsg, 'danger');
                            //bootbox.alert({ message: $scope.Labels.UcodeSetsActivityMsg, title: "Alert" })
                            return;
                        }

                        $.ajax({
                            url: getUcodePhasesDataAPI,
                            data: {
                                iEnvId: EnvId,
                                uCodeSetId: uCodeSetId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                phasesResult = result
                            },
                            error: function (result) {
                                result;
                            }
                        });

                        if (phasesResult.length > 0) {

                            showLssNotification('', $scope.Labels.UcodeSetsPhaseMsg, 'danger');
                            //bootbox.alert({ message: $scope.Labels.UcodeSetsPhaseMsg, title: "Alert" })
                            return;
                        }


                        $.ajax({
                            url: deleteUcodeSetAPI,
                            data: {
                                iEnvId: EnvId,
                                uCodeSetId: uCodeSetId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                // bootbox.dialog({ message: "Record deleted successfully ", title: "Alert" });
                                var grid = $("#uCodeSetsHomeGrid").data("kendoGrid")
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

    function insertUpdateSave(EnvId, EmployeeId, uCodeSetId, uCodeSetDesc, options) {
        if (validations(uCodeSetDesc)) {
            $.ajax({
                url: insertUpdateUcodeSetAPI,
                async: false,
                data: {
                    iEnvId: EnvId,
                    iEmployeeID: EmployeeId,
                    iUcodeSetId: uCodeSetId,
                    sUcodeSetDesc: uCodeSetDesc,
                },
                success: function (result) {

                    options.success(result);
                    //bootbox.alert({ message: $scope.Labels.UcodeSetsSaveMsg, title: "Success" })
                    if (uCodeSetId == 0) {
                        var grid = $("#uCodeSetsHomeGrid").data("kendoGrid")
                        grid.dataSource.read();
                    }

                },
                error: function (result) {
                }
            });
        }


    }
    function validations(uCodeSetDesc) {
        
        var strMessage = $scope.Labels.UcodeSetsValidationMsg + "<br><br>";
        var returnValue = true;
        

        if (uCodeSetDesc.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.UcodeSetsValidationMsg1 + "<br>"
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: "Alert" })

        return returnValue;
    }

    $scope.goToPhaseorActivities = function (phasesActivities, uCodeSetId, uCodeSetDesc) {

        var objUcodeSets =
            {
                UcodeSetId: uCodeSetId,
                UcodeSetDesc: uCodeSetDesc
            }

        if (phasesActivities === 'Phases') {
            commonLssService.LetterPanelId = 'UcodeSetsPhases';
            commonLssService.setLetterFormatState({ obj: objUcodeSets });
            commonLssService.SysName = "Ucode Phase";
            //$state.go("UcodeSetsPhases", { obj: objUcodeSets }, { reload: true });
        }
        else if (phasesActivities === 'Activities') {
            commonLssService.LetterPanelId = 'UcodeSetsActivity';
            commonLssService.setLetterFormatState({ obj: objUcodeSets });
            commonLssService.SysName = "Ucode Activity";
        }
    }


}]);