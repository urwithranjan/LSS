(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('AttorneyRatingFactorScaleCtrl', AttorneyRatingFactorScaleCtrl);

    AttorneyRatingFactorScaleCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state'];
    //commonLssService.setTitle("Attorney Rating Factor Scale");
    var preventAction = false;
    function AttorneyRatingFactorScaleCtrl($scope, commonLssService, $stateParams, $state) {
        updateTokens();
        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        var AttorneyRatingFactorScaleLabel = commonLssService.getCurrentLabels();// Letter spacific Lebel
        var commonLabel = GetScreenLocalizationLabels("CommonScreen");// get common Screen label
        var LoadAttorneyRatingFactorScale = null;
        var numbers = /^[0-9]+$/;

        $scope.AttorneyRatingFactorScaleGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Attorney Rating Factor Grid Export', 'AttorneyRatingFactorScaleGrid'));// load Report
        //Bind Datasource
        $scope.LoadAttorneyRatingFactorScaleGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {

                    $.ajax({
                        url: getAttorneyRatingFactorScaleAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            LoadAttorneyRatingFactorScale = result;
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                },
                update: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: updateAttorneyRatingFactorScale2API,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            FS_ID: options.data.FACTOR_SCALE_ID,
                            FR: options.data.FACTOR_RATING,
                            FR_Desc: options.data.FACTOR_RATING_DESCRIPTION,
                            empId: Empid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result == 2) {
                                //bootbox.dialog({
                                //    message: AttorneyRatingFactorScaleLabel.msgRatingScaleAlreadyPresent,
                                //    title: "Alert"
                                //})
                                 showLssNotification('', AttorneyRatingFactorScaleLabel.msgRatingScaleAlreadyPresent, 'warning');
                            }
                            if (result == 3) {
                                //bootbox.dialog({
                                //    message: AttorneyRatingFactorScaleLabel.msgRatingScaleDescAlreadyPresent,
                                //    title: "Alert"
                                //})
                                showLssNotification('', AttorneyRatingFactorScaleLabel.msgRatingScaleDescAlreadyPresent, 'warning');
                            }
                            var grid = $("#AttorneyRatingFactorScaleGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
                },
                create: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: insertAttorneyRatingFactorScaleAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            FR: options.data.FACTOR_RATING,
                            FR_Desc: options.data.FACTOR_RATING_DESCRIPTION,
                            empId: Empid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result == 2) {
                                //bootbox.dialog({
                                //    message: AttorneyRatingFactorScaleLabel.msgRatingScaleAlreadyPresent,
                                //    title: "Alert"
                                //})
                                showLssNotification('', AttorneyRatingFactorScaleLabel.msgRatingScaleAlreadyPresent, 'warning');
                            }
                            if (result == 3) {
                                //bootbox.dialog({
                                //    message: AttorneyRatingFactorScaleLabel.msgRatingScaleDescAlreadyPresent,
                                //    title: "Alert"
                                //})
                                showLssNotification('', AttorneyRatingFactorScaleLabel.msgRatingScaleDescAlreadyPresent, 'warning');
                            }
                            var grid = $("#AttorneyRatingFactorScaleGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });

                },
            },
            pageSize: $scope.AttorneyRatingFactorScaleGridOptions.pageable.pageSize,
            requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
            },
            schema: {
                model: {
                    id: "FACTOR_SCALE_ID",
                    fields: {
                        FACTOR_SCALE_ID: {
                            editable: false, nullable: false, type: "number"
                        },
                        FACTOR_RATING: {
                            type: "number", validation: { min: 0.1, required: true }, format: "{0:n0}"
                        },
                        FACTOR_RATING_DESCRIPTION: {
                            validation: {
                                required: true
                            }
                        }
                    }
                }
            }
        });
        $scope.AttorneyRatingFactorScaleGridOptions.dataSource = $scope.LoadAttorneyRatingFactorScaleGrid;
        //


        $scope.AttorneyRatingFactorScaleGridOptions.columns = [{
            field: "FACTOR_SCALE_ID", title: "FACTOR_SCALE_ID", hidden: true
        },
        {
            field: "FACTOR_RATING", title: AttorneyRatingFactorScaleLabel.lblRatingScale, attributes: { "class": "textalignright" }
        },
        {
            field: "FACTOR_RATING_DESCRIPTION", title: AttorneyRatingFactorScaleLabel.lblRatingScaleDesc,
        },
        {
            command: [{
                name: "edit", text: {
                    edit: " ", cancel: " ", update: " "
                }
            },
            {
                name: "Delete", text: "", imageClass: "k-icon k-delete",
                click: function (e) {  //add a click event listener on the delete button
                    if (e)
                        e.preventDefault(e);
                    //event.preventDefault();
                   e.stopPropagation(e);
                    var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                    var dataItem = $('#AttorneyRatingFactorScaleGrid').data('kendoGrid').dataItem(selectedrow);
                    bootbox.dialog({
                        message: AttorneyRatingFactorScaleLabel.msgDeleteFHalf + " (" + dataItem.FACTOR_RATING_DESCRIPTION + ") " + AttorneyRatingFactorScaleLabel.msgDeleteSHalf,
                        title: commonLabel.MsgTitle,
                        buttons: {
                            Yes: {
                                label: "Yes",
                                callback: function () {
                                    $.ajax({
                                        url: deleteAttorneyRatingFactorScaleAPI,
                                        dataType: "json",
                                        data: {
                                            Envid: _envid,
                                            factorid: dataItem.FACTOR_SCALE_ID
                                        },
                                        async: false,
                                        cache: false,
                                        success: function (result) {

                                            var grid = $("#AttorneyRatingFactorScaleGrid").data("kendoGrid");
                                            grid.dataSource.read();
                                        },
                                        error: function (result) {

                                        }
                                    });
                                }
                            },
                            NO: {
                                label: "No"
                            }
                        }
                    });

                }
            }]
        }
        ];
        $scope.AttorneyRatingFactorScaleGridOptions.autoBind = true;
        $scope.AttorneyRatingFactorScaleGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };//for inline editing
        $scope.AttorneyRatingFactorScaleGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
        $scope.AttorneyRatingFactorScaleGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
            $('#AttorneyRatingFactorScaleGrid').delegate('tr:last .k-invalid', 'focusout', function () {                
                e.container.closest(".k-grid-content").css("padding-bottom", "27px");
            });
        }
        $scope.AttorneyRatingFactorScaleGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('LSS Attorney Rating Factor Scale Grid Export', 'AttorneyRatingFactorScaleGrid');
            preventAction = false;
        }
        $scope.AttorneyRatingFactorScaleGridOptions.cancel = function (e) {
            preventAction = false;
        }

    }

})();
