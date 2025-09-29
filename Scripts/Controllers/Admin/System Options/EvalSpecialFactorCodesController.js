lssMvcApp.controllerProvider.register("EvalSpecialFactorCodesCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
    commonLssService.setTitle("Eval Special Factor Codes");

    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var length, FactorDescval, FactorCDval;
    var preventAction = false;
    $scope.SpecialFactorCodesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Eval Special Factor Codes Grid Export', 'SpecialFactorCodeGrid'));
    $scope.SpecialFactorCodesSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getspecialfactorcodedata,
                    dataType: "json",
                    data: {
                        envId: EnvId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);

                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
            },

            create: function (options) {
                preventAction = false;
                var item = options.data;
                FactorDescval = item.FactorDesc;
                FactorCDval = item.FactorCD;
                $.ajax({
                    url: insertevalspecialfactorcode,
                    data: {
                        envId: EnvId,
                        FactorDesc: FactorDescval,
                        FactorCd: FactorCDval,
                        sEmployeeID: EmployeeID
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                        $('#SpecialFactorCodeGrid').data('kendoGrid').dataSource.read();
                    },
                    error: function (result) {
                        result;
                    }
                });
            },
            update: function (options) {
                preventAction = false;
                var item = options.data;
                var FactorId = item.FactorId;
                FactorDescval = item.FactorDesc;
                FactorCDval = item.FactorCD;
                $.ajax({
                    url: updateevalspecialfactorcode,
                    data: {
                        envId: EnvId,
                        FactorId: FactorId,
                        FactorDesc: FactorDescval,
                        FactorCd: FactorCDval,
                        sEmployeeID: EmployeeID
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                        $('#SpecialFactorCodeGrid').data('kendoGrid').dataSource.read();
                    },
                    error: function (result) {
                        result;
                    }
                });
            }
        },
        schema: {
            model: {
                id: "FactorId",
                fields: {
                    FactorId: { type: "number" },
                    FactorDesc: { type: "string", validation: { maxlength: ValidateField, required: true, required: { message: $scope.Labels.Msg3 } } },
                    FactorCD: { type: "string", validation: { maxlength: ValidateField, required: true, required: { message: $scope.Labels.Msg4 } } }
                }

            }
        },
        pageSize: $scope.SpecialFactorCodesGridOptions.pageable.pageSize
       , requestStart: function (e) { //prevent grid navigation
        if (preventAction) {
            e.preventDefault();
        }
    }
    });

    $scope.SpecialFactorCodesGridOptions.dataSource = $scope.SpecialFactorCodesSource;

    $scope.SpecialFactorCodesGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.SpecialFactorCodesGridOptions.dataBound = datalength;
    $scope.SpecialFactorCodesGridOptions.autobind = true;
    $scope.SpecialFactorCodesGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.SpecialFactorCodesGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.SpecialFactorCodesGridOptions.edit = function (e) {
        preventAction = true;
    }
    //$scope.SpecialFactorCodesGridOptions.dataBound = function (e) {
    //    preventAction = false;
    //}
    $scope.SpecialFactorCodesGridOptions.columns = [
                { field: "FactorId", title: "Factor Id", hidden: true, menu: false},
                { field: "FactorDesc", title: $scope.Labels.AdminSpecialFactorDesc },
                { field: "FactorCD", title: $scope.Labels.AdminSpecialFactorCD },
                  {
                      command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                        { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px"
                  }
    ];

    function ValidateField(input) {
        if (input.is("[data-bind='value:FactorCD']")) {
            if (input.val().length > 2) {
                input.attr("data-maxlength-msg", $scope.Labels.Msg1);
                console.log(input);
                return false;
            }
            else
                return true;
        }
        if (input.is("[data-bind='value:FactorDesc']") && input.val().length > 25) {
            input.attr("data-maxlength-msg", $scope.Labels.Msg2);
            console.log(input);
            return false;
        }
        else
            return true;
    }
    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deFactorId = dataItem.FactorId;
        var deFactorDesc = dataItem.FactorDesc;       

        bootbox.dialog({
            message: $scope.Labels.Msg5.replace("#Factore#", deFactorDesc),
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {

                        $.ajax({
                            url: deleteevalspecialfactorcode,
                            data: {
                                envId: EnvId,
                                FactorId: deFactorId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#SpecialFactorCodeGrid").data("kendoGrid")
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
    function datalength(kendoEvent) {
        length = kendoEvent.sender.dataSource._data.length;
        commonLssService.CheckGrid('LSS Eval Special Factor Codes Grid Export', 'SpecialFactorCodeGrid');
        preventAction = false;
    }
    });

}]);