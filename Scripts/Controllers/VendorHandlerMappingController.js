
lssMvcApp.controllerProvider.register("VendorHandlerMappingCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Vendor Handler Mapping");
    var preventAction = false;

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    //$scope.Labels = GetScreenLocalizationLabels("VendorHandlerMapping");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.VendorHandlerGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Vendor Handler Mapping Grid Export', 'VendorHandlerGrid'));
    $scope.VendorHandlerData = [];
   
    //Set Datasource for the Grid 
    $scope.LoadVendorHandlrGrid = new kendo.data.DataSource({
        type: "json",
        //change: function (e) {
        //    var ds = $("#VendorHandlerGrid").data('kendoGrid').dataSource;
        //    if (e.action == "itemchange") {
        //        var dataItem = ds.getByUid(e.items[0].uid);
        //    }
        //},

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
                    url: VendorHandlerMappingGetAllAPI,
                    dataType: "json",
                    data: {
                        envId: Env,
                    },
                    async: true,
                    cache: false,
                    success: function (result) {

                        $scope.VendorHandlerData = [];
                        var MapId = 0;
                        angular.forEach(result, function (value, key) {

                            $scope.VendorHandlerData.push({
                                VendorHandlerMapID: MapId,
                                InCode: value.InCode,
                                OutCode: value.OutCode,
                                VendorName: value.VendorName,
                            });
                            MapId = MapId + 1;
                        });
                        options.success($scope.VendorHandlerData);

                    },
                    error: function (result) {
                    }
                });
            },

            create: function (options) {
                preventAction = false;
                if (validations(options, 'I')) {
                    var oVendorHandlerMapID = options.data.VendorHandlerMapID;
                    var oInCode = options.data.InCode;
                    var oOutCode = options.data.OutCode;
                    var oVendorName = options.data.VendorName.trim();

                    $.ajax({
                        url: InsertVendorHelpermappingAPI,
                        data: {
                            iEnv: Env,
                            sInCd: oInCode,
                            sOutCd: oOutCode,
                            sVendor: oVendorName,
                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.alert({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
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
                    var oVendorHandlerMapID = options.data.VendorHandlerMapID;
                    var oInCode = options.data.InCode;
                    var oOutCode = options.data.OutCode;
                    var oVendorName = options.data.VendorName.trim();

                    $.ajax({
                        url: UpdateVendorHelperMappingAPI,
                        data: {
                            iEnv: Env,
                            sInCd: oInCode,
                            sOutCd: oOutCode,
                            sVendor: oVendorName,
                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.alert({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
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
                id: "VendorHandlerMapID",
                fields: {
                    VendorHandlerMapID: {
                        nullable: false,
                    },
                    InCode: {
                        nullable: false,
                        type: "string",
                        validation: {
                            InCodevalidation: function (input) {
                                if (input.is("[name='InCode']") && input.val() == "") {
                                    // set the custom message
                                    input.attr("data-InCodeValidation-msg", $scope.Labels.InCodeRequired);
                                    return input.val();
                                }
                                return true;
                            }
                        },

                    },
                    OutCode: {
                        nullable: false,
                        editable: true,
                        type: "string",
                        validation: {
                            OutCodeValidation: function (input) {
                                if (input.is("[name='OutCode']") && input.val() == "") {
                                    input.attr("data-OutCodeValidation-msg", $scope.Labels.OutCodeRequired);
                                    return input.val();
                                }
                                return true;
                            }
                        },
                    },
                    VendorName: {
                        nullable: false,
                        editable: true,
                        validation: {
                            VendorNameValidation: function (input) {
                                if (input.is("[name='VendorName']") && input.val() == "") {
                                    input.attr("data-VendorNameValidation-msg", $scope.Labels.VendorNameRequired);
                                    return input.val();
                                }
                                return true;
                            }
                        },
                    },
                }
            }
        },

        pageSize: $scope.VendorHandlerGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    // Set Grid Column properties
    $scope.VendorHandlerGridOptions.columns = [
                                     { field: "InCode", title: $scope.Labels.LabelInCode,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                                     { field: "OutCode", title: $scope.Labels.LabelOutCode,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                                     { field: "VendorName", title: $scope.Labels.LabelVendorName },
                                     { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }],}];
   

    // Delete a row
    function deleteItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteAlertMessage,
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.LabelYes,
                    callback: function () {
                        var oClaimHandlerMapID = dataItem.VendorHandlerMapID;
                        var osInCd = dataItem.InCode;
                        var osOutCd = dataItem.OutCode;
                        $.ajax({
                            url: DeleteVendorHandlerMappingAPI,
                            data: {
                                iEnv: Env,
                                sInCd: osInCd,
                                sOutCd: osOutCd,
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
                    label: $scope.Labels.LabelNo,
                    callback: function () {

                    }
                }
            }
        });

    }



    $scope.VendorHandlerGridOptions.dataSource = $scope.LoadVendorHandlrGrid;
    $scope.VendorHandlerGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    
    $scope.VendorHandlerGridOptions.autoBind = true;
    $scope.VendorHandlerGridOptions.editable = { mode: 'inline', };

    $scope.VendorHandlerGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {

            $('[name="InCode"]').attr("disabled", true).css("background-color", "aliceBlue");
            $('[name="OutCode"]').attr("disabled", true).css("background-color", "aliceBlue");

        }
    }


    $scope.VendorHandlerGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.VendorHandlerGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.VendorHandlerGridOptions.dataBound = function () {
        preventAction = false;
        commonLssService.CheckGrid('LSS Vendor Handler Mapping Grid Export', 'VendorHandlerGrid');
    };

    $scope.RefreshGrid = function () {
       
        $scope.VendorHandlerData = [];
        var grid = $("#VendorHandlerGrid").data("kendoGrid");
        grid.dataSource.read();
       
    }


    function validations(options, Operation) {
        var returnValue = true;
        var KeyDupCnt = 0;
        var strMessage = $scope.Labels.BlankFieldMessage + "<br/>";

        if (options.data.InCode === "") {
            strMessage = strMessage + " " + "\u2022 " + $scope.Labels.InCodeBlankMessage + "<br/>"
            returnValue = false;
        }

        if (options.data.OutCode === "") {
            strMessage = strMessage + " " + "\u2022 " + $scope.Labels.OutCodeBlankMessage + "<br/>"
            returnValue = false;
        }

        if (!returnValue) {
            bootbox.alert({ message: strMessage, title: $scope.Labels.LabelAlert });
            returnValue = false;
        }
        else {

            // Calculate no of times a field InCode and OutCode combination is repeated
            angular.forEach($scope.VendorHandlerData, function (value, key) {
                if (options.data.InCode == value.InCode && options.data.OutCode == value.OutCode) {
                    KeyDupCnt = KeyDupCnt + 1;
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
}]);