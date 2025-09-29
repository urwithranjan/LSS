lssMvcApp.controllerProvider.register("ClaimHandlerMappingtCtrl", ['$scope', 'commonLssService', '$http', '$route', function ($scope, commonLssService, $http, $route) {
    updateTokens();
    commonLssService.setTitle("Claim Handler Mapping");
    var preventAction = false;

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    //$scope.Labels = GetScreenLocalizationLabels("ClaimHandlerMapping");
    $scope.Labels = commonLssService.getCurrentLabels();


    $scope.ClaimHandlrGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Claim Handler Mapping Grid Export', 'ClaimHandlrGrid'));

    $scope.ClaimHandlerData = [];


    //Set Datasource for the Grid 
    $scope.LoadClaimHandlrGrid = new kendo.data.DataSource({
        type: "json",

        change: function (e) {
            var ds = $("#ClaimHandlrGrid").data('kendoGrid').dataSource;

            if (e.action == "itemchange") {
                var dataItem = ds.getByUid(e.items[0].uid);
            }
        },

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {
                $.ajax({
                    url: claimHandlerMappingGetAllAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                    },
                    async: true,
                    cache: false,
                    success: function (result) {
                        var MapId = 1;
                        $scope.ClaimHandlerData =[];
                        angular.forEach(result, function (value, key) {
                            $scope.ClaimHandlerData.push({
                                    ClaimHandlerMapID: MapId,
                                    InCode: value.InCode,
                                    OutCode: value.OutCode,
                                    RepName: value.RepName,
                                });
                            MapId = MapId +1;
                        });
                        options.success($scope.ClaimHandlerData);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                if (validations(options, 'I')) {
                    var oClaimHandlerMapID = options.data.ClaimHandlerMapID;
                    var oInCode = options.data.InCode.trim();
                    var oOutCode = options.data.OutCode.trim();
                    var oRepName = options.data.RepName.trim();

                    $.ajax({
                            url: insertClaimHandlerMappingAPI,
                            data: {
                                iEnvId: Env,
                                sInCd: oInCode,
                                sOutCd: oOutCode,
                                sRepName: oRepName,
                            },
                            success: function (result) {
                                options.success(result);
                                //bootbox.dialog({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
                                $scope.RefreshGrid();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                }
            },
            update: function (options) {
                preventAction = false;
                if (validations(options, 'U')) {
                    var oClaimHandlerMapID = options.data.ClaimHandlerMapID;
                    var oInCode = options.data.InCode.trim();
                    var oOutCode = options.data.OutCode.trim();
                    var oRepName = options.data.RepName.trim();

                    $.ajax({
                            url: updateClaimHandlerMappingAPI,
                            data: {
                                iEnvId: Env,
                                sInCd: oInCode,
                                sOutCd: oOutCode,
                                sRepName: oRepName,
                            },
                            success: function (result) {
                                options.success(result);
                                //bootbox.dialog({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
                                $scope.RefreshGrid();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                }
            },




        },
        schema: {
                model: {
                    id: "ClaimHandlerMapID",
                    fields: {
                        ClaimHandlerMapID: {
                            nullable: false,
                        },
                        InCode: {
                            nullable: false,
                            validation: { required: true },
                        },
                        OutCode: {
                            nullable: false,
                            editable: true,
                            validation: { required: true },
                        },
                        RepName: {
                            nullable: false,
                            editable: true,
                            validation: { required: true }
                        },
                    }
                }
            },

        pageSize: $scope.ClaimHandlrGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if(preventAction) {
                e.preventDefault();
            }
        }
    });


    // Set Grid Column properties
    $scope.ClaimHandlrGridOptions.columns =[
    //{ field: "DocumentationID", title: $scope.Labels.LabelDocumentationID, hidden: true, menu: false },
    {
            field: "InCode", title: $scope.Labels.LabelInCode, },
    {
            field: "OutCode", title: $scope.Labels.LabelOutCode, },
    {
            field: "RepName", title: $scope.Labels.LabelRepName, },
            { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", click: deleteItem, imageClass: "k-icon k-delete" }], },
    ];


    // Delete a row
    function deleteItem(e) {
        if(e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
                message: $scope.Labels.DeleteAlertMessage,
                title: $scope.Labels.LabelAlert,
                buttons: {
                    Yes: {
                        label: $scope.Labels.LabelYes,
                        callback: function () {
                            var oClaimHandlerMapID = dataItem.ClaimHandlerMapID;
                            var osInCd = dataItem.InCode;
                            var osOutCd = dataItem.OutCode;
                            $.ajax({
                                url: deleteClaimHandlerMappingAPI,
                                data: {
                                    iEnvId: Env,
                                    sInCd: osInCd,
                                    sOutCd: osOutCd,
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    $scope.RefreshGrid();
                                    //showLssNotification('', 'Data deleted successfully', 'success');
                                },
                                error: function (result) {
                                    result;
                                }
                            });
                        }
                    },
                    No: {
                        label: $scope.Labels.LabelNo,
                        callback: function () {

                        }
                    }
                }
            });

    }

    // Set Grid Properties
    $scope.ClaimHandlrGridOptions.dataSource = $scope.LoadClaimHandlrGrid;
    $scope.ClaimHandlrGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
}];
 
    $scope.ClaimHandlrGridOptions.autoBind = true;
    $scope.ClaimHandlrGridOptions.editable = { mode : 'inline' };
    $scope.ClaimHandlrGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            $('[name="InCode"]').attr("disabled", true);
            $('[name="OutCode"]').attr("disabled", true);
        }
    }


    $scope.ClaimHandlrGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.ClaimHandlrGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.ClaimHandlrGridOptions.dataBound = function () {
        preventAction = false;
        commonLssService.CheckGrid('LSS Claim Handler Mapping Grid Export', 'ClaimHandlrGrid');
    };

    // Check for blank space/Duplicate values for column values
    function validations(options, Operation) {
        var returnValue = true;
        var KeyDupCnt = 0;
        var strMessage = $scope.Labels.BlankFieldMessage + "<br/>";

        if (options.data.InCode.trim() === "") {
            strMessage = strMessage + " " + "\u2022 " + $scope.Labels.InCodeBlankMessage + "<br/>"
            returnValue = false;
        }

        if (options.data.OutCode.trim() === "") {
            strMessage = strMessage + " " + "\u2022 " + $scope.Labels.OutCodeBlankMessage + "<br/>"
            returnValue = false;
        }


        if (!returnValue) {
            bootbox.alert({ message: strMessage, title: $scope.Labels.LabelAlert });
            returnValue = false;
        }
        else {
            // Calculate no of times a field InCode and OutCode combination is repeated
            angular.forEach($scope.ClaimHandlerData, function (value, key) {
                if(options.data.InCode.toUpperCase().trim() == value.InCode.toUpperCase().trim() && options.data.OutCode.toUpperCase().trim() == value.OutCode.toUpperCase().trim()) {
                    KeyDupCnt = KeyDupCnt +1;
                }
            });

            if ((KeyDupCnt > 0 && Operation == 'I') || (KeyDupCnt > 1 && Operation == 'U')) {
                bootbox.alert({
                        message: $scope.Labels.DuplicateRecTitle + '\u2022 ' + $scope.Labels.DuplicateRecMessage, title: $scope.Labels.LabelAlert
                    });
                returnValue = false;
            }
        }

        return returnValue;
    }

    // Refresh the grid on Addition/ deletion of any record
    $scope.RefreshGrid = function () {
        $scope.ClaimHandlerData =[];
        var grid = $("#ClaimHandlrGrid").data("kendoGrid");
        grid.dataSource.read();
    }

    }]);